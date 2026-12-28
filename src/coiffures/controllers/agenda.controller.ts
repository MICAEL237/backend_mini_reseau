import type { RequestHandler } from "express";
import {
  attachChoixToRendezVous,
  createCreneau,
  createDisponible,
  createRendezVous,
  deleteCreneau,
  deleteDisponible,
  getRendezVousDetails,
  listAllRendezVous,
  listCreneauxByDate,
  listDisponibilites,
  listUserRendezVous,
  updateRendezVousStatus,
} from "../services/agenda.service.js";
import { GetCreneauxByDateSchema } from "../schemas/agenda.js";

const getParam = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : null;

export const listDisponibilitesController: RequestHandler = async (_req, res) => {
  try {
    res.status(200).json(await listDisponibilites());
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la recuperation des disponibilites" });
  }
};

export const listCreneauxByDateController: RequestHandler = async (req, res) => {
  const result = GetCreneauxByDateSchema.safeParse({
    date: req.params.date ?? req.query.date,
  });
  if (!result.success) {
    res.status(400).json({
      message: "Données invalides",
      errors: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  try {
    const outcome = await listCreneauxByDate(result.data.date);
    if ("data" in outcome) res.status(outcome.status).json(outcome.data);
    else res.status(outcome.status).json({ message: outcome.message });
  } catch {
    res.status(500).json({ message: "Erreur lors de la recuperation des creneaux" });
  }
};

export const createDisponibleController: RequestHandler = async (req, res) => {
  try {
    const result = await createDisponible(req.body.date);
    if ("data" in result) res.status(result.status).json(result.data);
    else res.status(result.status).json({ message: result.message });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la creation de la date" });
  }
};

export const deleteDisponibleController: RequestHandler = async (req, res) => {
  try {
    const id = getParam(req.params.id);
    if (!id) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }
    await deleteDisponible(id);
    res.status(200).json({ message: "Date supprimee" });
  } catch {
    res.status(404).json({ message: "Date introuvable" });
  }
};

export const createCreneauController: RequestHandler = async (req, res) => {
  try {
    const dateId = getParam(req.params.dateId);
    if (!dateId) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }
    const result = await createCreneau(
      dateId,
      req.body.heureDebut,
      req.body.heureFin,
    );
    if ("data" in result) res.status(result.status).json(result.data);
    else res.status(result.status).json({ message: result.message });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la creation du creneau" });
  }
};

export const deleteCreneauController: RequestHandler = async (req, res) => {
  try {
    const creneauId = getParam(req.params.creneauId);
    if (!creneauId) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }
    await deleteCreneau(creneauId);
    res.status(200).json({ message: "Creneau supprime" });
  } catch {
    res.status(404).json({ message: "Creneau introuvable" });
  }
};

export const createRendezVousController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }
  try {
    const result = await createRendezVous(
      req.body.dateId,
      req.body.creneauId,
      req.user.id,
      req.body.choixId,
      req.body.lieu,
    );
    if ("data" in result) res.status(result.status).json(result.data);
    else res.status(result.status).json({ message: result.message });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la creation du rendez-vous" });
  }
};

export const myRendezVousController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }
  res.status(200).json(await listUserRendezVous(req.user.id));
};

export const allRendezVousController: RequestHandler = async (_req, res) => {
  res.status(200).json(await listAllRendezVous());
};

export const getRendezVousDetailsController: RequestHandler = async (
  req,
  res,
) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  const id = getParam(req.params.id);
  if (!id) {
    res.status(400).json({ message: "Identifiant invalide" });
    return;
  }

  try {
    const result = await getRendezVousDetails(id, {
      id: req.user.id,
      role: req.user.role,
    });
    if ("data" in result) res.status(result.status).json(result.data);
    else res.status(result.status).json({ message: result.message });
  } catch (error) {
    console.error("Erreur lors de la recuperation du rendez-vous", error);
    res.status(500).json({ message: "Erreur lors de la recuperation du rendez-vous" });
  }
};

export const attachChoixController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  const id = getParam(req.params.id);
  if (!id) {
    res.status(400).json({ message: "Identifiant invalide" });
    return;
  }

  try {
    const result = await attachChoixToRendezVous(
      id,
      { id: req.user.id, role: req.user.role },
      { coiffureId: req.body.coiffureId, prixPropose: req.body.prixPropose },
    );
    if ("data" in result) res.status(result.status).json(result.data);
    else res.status(result.status).json({ message: result.message });
  } catch (error) {
    console.error("Erreur lors de l'association du choix au rendez-vous", error);
    res.status(500).json({ message: "Erreur lors de l'enregistrement du choix" });
  }
};

export const updateRendezVousStatusController: RequestHandler = async (
  req,
  res,
) => {
  const id = getParam(req.params.id);
  if (!id) {
    res.status(400).json({ message: "Identifiant invalide" });
    return;
  }

  try {
    const result = await updateRendezVousStatus(
      id,
      req.body.status,
      req.body.commentaire,
    );
    if ("data" in result) res.status(result.status).json(result.data);
    else res.status(result.status).json({ message: result.message });
  } catch (error) {
    console.error("Erreur lors de la mise a jour du statut du rendez-vous", error);
    res.status(500).json({ message: "Erreur lors de la mise a jour du statut du rendez-vous" });
  }
};
