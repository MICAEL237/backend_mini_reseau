import { getIO } from "../../realtime/socket.js";
import {
  ModelNotification,
  type NotificationPayloadInput,
} from "../models/models.notification.js";

type RendezVousNotificationSource = {
  id: string;
  userId: string;
  status?: "valide" | "confirmer" | "refuser" | string;
  commentaire?: string | null;
  date?: { date: string } | null;
  creneau?: { heureDebut: string; heureFin: string } | null;
  user?: {
    nom?: string | null;
    prenom?: string | null;
    email?: string | null;
    role?: string;
  } | null;
  choix?: { coiffure?: { nom?: string | null } | null } | null;
};

type PublicationNotificationSource = {
  id: string;
  userId: string;
  description?: string | null;
  image?: string;
  mediaType?: string;
  user?: { nom?: string | null; prenom?: string | null } | null;
};

type CoiffureNotificationSource = {
  id: string;
  nom?: string | null;
  prix: unknown;
  images?: string[];
};

const sendNotificationToUsers = async (
  userIds: string[],
  payload: NotificationPayloadInput,
) => {
  const notifications = await ModelNotification.createForUsers(userIds, payload);

  const io = getIO();
  if (io) {
    for (const notification of notifications) {
      io.to(`user:${notification.userId}`).emit("notification", notification);
    }
  }

  return notifications;
};

// Evenement temps reel (sans entree en base) pour rafraichir les pages de detail
// et le carnet de RDV ouverts chez le client et les admins.
export const emitRendezVousUpdated = (rendezVous: {
  id: string;
  userId: string;
  status?: string;
}) => {
  const io = getIO();
  if (!io) return;

  const payload = {
    rendezVousId: rendezVous.id,
    userId: rendezVous.userId,
    status: rendezVous.status,
    link: `/users/rendez-vous/${rendezVous.id}`,
  };

  io.to(`user:${rendezVous.userId}`).emit("rendez_vous:updated", payload);
  io.to("admins").emit("rendez_vous:updated", payload);
};

const formatRendezVousSlot = (rendezVous: RendezVousNotificationSource) => {
  const datePart = rendezVous.date?.date ?? "date à confirmer";
  const timePart = rendezVous.creneau
    ? ` (${rendezVous.creneau.heureDebut} - ${rendezVous.creneau.heureFin})`
    : "";
  return `${datePart}${timePart}`;
};

// 1. Prise de rendez-vous d'un client -> notification pour tous les admins
export const notifyAdminsNewRendezVous = async (
  rendezVous: RendezVousNotificationSource,
) => {
  const clientName =
    [rendezVous.user?.prenom, rendezVous.user?.nom].filter(Boolean).join(" ") ||
    rendezVous.user?.email ||
    "Un client";
  const coiffureName = rendezVous.choix?.coiffure?.nom;
  const slot = formatRendezVousSlot(rendezVous);

  const adminIds = (await ModelNotification.findRecipientIds("admin")).filter(
    (id) => id !== rendezVous.userId || rendezVous.user?.role !== "admin",
  );

  return sendNotificationToUsers(adminIds, {
    type: "rendez_vous_cree",
    title: "Nouvelle prise de rendez-vous",
    message: `${clientName} a pris un rendez-vous pour le ${slot}${
      coiffureName ? ` - ${coiffureName}` : ""
    }.`,
    data: {
      rendezVousId: rendezVous.id,
      userId: rendezVous.userId,
      link: `/admin/rendez-vous/${rendezVous.id}`,
    },
  });
};

// 2. Nouvelle publication -> notification pour tous les utilisateurs
export const notifyAllNewPublication = async (
  publication: PublicationNotificationSource,
) => {
  const authorName =
    [publication.user?.prenom, publication.user?.nom].filter(Boolean).join(" ") ||
    "GigiBeauty";
  const description = publication.description?.trim();

  const userIds = await ModelNotification.findRecipientIds();

  return sendNotificationToUsers(userIds, {
    type: "nouvelle_publication",
    title: "Nouvelle publication",
    message: description
      ? `${authorName} a publié : « ${description.slice(0, 100)}${description.length > 100 ? "..." : ""} »`
      : `${authorName} a publié une nouvelle publication.`,
    data: {
      publicationId: publication.id,
      mediaType: publication.mediaType ?? "image",
    },
  });
};

// 3. Modification du statut d'un RDV -> uniquement l'auteur du rendez-vous
export const notifyRendezVousStatusChanged = async (
  rendezVous: RendezVousNotificationSource,
) => {
  const slot = formatRendezVousSlot(rendezVous);
  const status = rendezVous.status ?? "valide";

  const labels: Record<string, { title: string; verb: string }> = {
    valide: { title: "Rendez-vous validé", verb: "a été validé" },
    confirmer: { title: "Rendez-vous confirmé", verb: "a été confirmé" },
    refuser: { title: "Rendez-vous refusé", verb: "a été refusé" },
  };
  const label = labels[status] ?? labels.valide;
  const commentaire = rendezVous.commentaire?.trim();

  return sendNotificationToUsers([rendezVous.userId], {
    type: "rendez_vous_statut",
    title: label.title,
    message:
      `Votre rendez-vous du ${slot} ${label.verb}.` +
      (commentaire ? ` Motif : ${commentaire}` : ""),
    data: {
      rendezVousId: rendezVous.id,
      status,
      commentaire: commentaire ?? null,
      link: `/users/rendez-vous/${rendezVous.id}`,
    },
  });
};

// 4. Nouvelle coiffure disponible -> notification pour tous les utilisateurs
export const notifyAllNewCoiffure = async (
  coiffure: CoiffureNotificationSource,
) => {
  const nom = coiffure.nom?.trim() || "GigiBeauty";
  const prix = Number(coiffure.prix);

  const userIds = await ModelNotification.findRecipientIds();

  return sendNotificationToUsers(userIds, {
    type: "nouvelle_coiffure",
    title: "Nouvelle coiffure disponible",
    message: `Découvrez notre nouvelle coiffure « ${nom} »${
      !Number.isNaN(prix) ? ` à ${prix.toLocaleString("fr-FR")} FCFA` : ""
    }.`,
    data: {
      coiffureId: coiffure.id,
      nom: coiffure.nom ?? null,
      prix: Number.isNaN(prix) ? null : prix,
      image: coiffure.images?.[0] ?? null,
      link: "/coiffures",
    },
  });
};
