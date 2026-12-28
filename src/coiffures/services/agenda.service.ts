import prisma from "../../config/prisma.js";
import { SALON_LIEU } from "../constants.js";
import { ModelAgenda } from "../models/models.agenda.js";
import {
  notifyAdminsNewRendezVous,
  notifyRendezVousStatusChanged,
} from "../../notifications/services/notification.service.js";

const isValidDate = (date: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
};

export const listDisponibilites = () => ModelAgenda.findDisponibilites();

export const listCreneauxByDate = async (date: string) => {
  if (!isValidDate(date)) return { status: 400 as const, message: "Date invalide" };

  const disponible = await ModelAgenda.findCreneauxByDate(date);
  if (!disponible) return { status: 404 as const, message: "Date introuvable" };

  return {
    status: 200 as const,
    data: disponible.creneaux.map((creneau) => {
      const reserve = creneau.rendezVous.length > 0;
      return {
        id: creneau.id,
        dateId: disponible.id,
        date: disponible.date,
        heureDebut: creneau.heureDebut,
        heureFin: creneau.heureFin,
        disponible: !reserve,
        reserve,
        reservations: creneau.rendezVous,
      };
    }),
  };
};

export const createDisponible = async (date: string) => {
  if (!isValidDate(date)) return { status: 400 as const, message: "Date invalide" };
  if (new Date(`${date}T00:00:00Z`) < new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z")) {
    return { status: 400 as const, message: "La date doit etre future" };
  }
  try {
    return {
      status: 201 as const,
      data: await ModelAgenda.createDisponible(date),
    };
  } catch {
    return { status: 409 as const, message: "Cette date existe deja" };
  }
};

export const deleteDisponible = (id: string) => ModelAgenda.deleteDisponible(id);

export const createCreneau = async (
  disponibleId: string,
  heureDebut: string,
  heureFin: string,
) => {
  const disponible = await ModelAgenda.findDisponibleById(disponibleId);
  if (!disponible) return { status: 404 as const, message: "Date introuvable" };
  if (heureFin <= heureDebut) {
    return { status: 400 as const, message: "Heure de fin invalide" };
  }

  try {
    return {
      status: 201 as const,
      data: await ModelAgenda.createCreneau(disponibleId, heureDebut, heureFin),
    };
  } catch {
    return { status: 409 as const, message: "Ce creneau existe deja" };
  }
};

export const deleteCreneau = (id: string) => ModelAgenda.deleteCreneau(id);

export const createRendezVous = async (
  dateId: string,
  creneauId: string,
  userId: string,
  choixId?: string,
  lieu?: string,
) => {
  const creneau = await ModelAgenda.findCreneauById(creneauId);
  if (!creneau || creneau.disponibleId !== dateId) {
    return { status: 404 as const, message: "Date ou creneau introuvable" };
  }
  if (creneau.rendezVous.length > 0) {
    return { status: 409 as const, message: "Ce creneau est deja reserve" };
  }

  const appointmentStart = new Date(
    `${creneau.disponible.date}T${creneau.heureDebut}:00`,
  );
  const createdAt = new Date();

  if (createdAt >= appointmentStart) {
    return {
      status: 400 as const,
      message: "La date de creation doit etre avant la date du rendez-vous",
    };
  }

  if (choixId) {
    const choix = await prisma.choix.findUnique({
      where: { id: choixId },
    });
    if (!choix || choix.userId !== userId) {
      return { status: 404 as const, message: "Choix introuvable" };
    }
  }

  let rendezVous;
  try {
    rendezVous = await ModelAgenda.createRendezVous(
      dateId,
      creneauId,
      userId,
      choixId,
      lieu,
    );
  } catch {
    return { status: 409 as const, message: "Ce rendez-vous existe deja" };
  }

  await notifyAdminsNewRendezVous(rendezVous).catch((error) => {
    console.error(
      "Erreur lors de l'envoi des notifications aux admins pour le rendez-vous",
      error,
    );
  });

  return { status: 201 as const, data: rendezVous };
};

export const updateRendezVousStatus = async (
  id: string,
  status: "valide" | "confirmer" | "refuser",
  commentaire?: string,
) => {
  const existing = await ModelAgenda.findRendezVousById(id);
  if (!existing) {
    return { status: 404 as const, message: "Rendez-vous introuvable" };
  }

  if (status === "refuser" && !commentaire?.trim()) {
    return {
      status: 400 as const,
      message: "Le commentaire est obligatoire en cas de refus",
    };
  }

  const rendezVous = await ModelAgenda.updateRendezVousStatus(
    id,
    status,
    commentaire !== undefined ? commentaire.trim() || null : existing.commentaire,
  );

  await notifyRendezVousStatusChanged(rendezVous).catch((error) => {
    console.error(
      "Erreur lors de l'envoi de la notification de changement de statut du rendez-vous",
      error,
    );
  });

  return { status: 200 as const, data: rendezVous };
};

export const listUserRendezVous = (userId: string) =>
  ModelAgenda.findRendezVousByUser(userId);
export const listAllRendezVous = () => ModelAgenda.findAllRendezVous();

export const getRendezVousDetails = async (
  id: string,
  requester: { id: string; role: "client" | "admin" },
) => {
  const rendezVous = await ModelAgenda.findRendezVousById(id);
  if (!rendezVous) {
    return { status: 404 as const, message: "Rendez-vous introuvable" };
  }

  // Un admin peut voir tous les rendez-vous ; un client uniquement les siens.
  if (requester.role !== "admin" && rendezVous.userId !== requester.id) {
    return { status: 403 as const, message: "Acces interdit" };
  }

  return {
    status: 200 as const,
    data: {
      ...rendezVous,
      lieu: rendezVous.lieu?.trim() || SALON_LIEU.libelleComplet,
      lieuDetails: SALON_LIEU,
    },
  };
};

export const attachChoixToRendezVous = async (
  id: string,
  requester: { id: string; role: "client" | "admin" },
  values: { coiffureId: string; prixPropose: number },
) => {
  const existing = await ModelAgenda.findRendezVousById(id);
  if (!existing) {
    return { status: 404 as const, message: "Rendez-vous introuvable" };
  }
  if (requester.role !== "admin" && existing.userId !== requester.id) {
    return { status: 403 as const, message: "Acces interdit" };
  }

  const coiffure = await prisma.coiffure.findUnique({
    where: { id: values.coiffureId },
  });
  if (!coiffure) {
    return { status: 404 as const, message: "Coiffure introuvable" };
  }

  const choix = await prisma.choix.create({
    data: {
      userId: existing.userId,
      coiffureId: values.coiffureId,
      prixPropose: values.prixPropose,
    },
  });

  const rendezVous = await prisma.rendezVous.update({
    where: { id },
    data: { choixId: choix.id },
    include: {
      date: true,
      creneau: true,
      user: { omit: { password: true } },
      choix: { include: { coiffure: true } },
    },
  });

  return {
    status: 200 as const,
    data: {
      ...rendezVous,
      lieu: rendezVous.lieu?.trim() || SALON_LIEU.libelleComplet,
      lieuDetails: SALON_LIEU,
    },
  };
};
