import type { RequestHandler } from "express";
import {
  createChoix,
  getChoix,
  listAllChoix,
  listMyChoix,
} from "../services/choix.service.js";

export const createChoixController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  try {
    const choix = await createChoix(
      req.user.id,
      req.body.coiffureId,
      req.body.prixPropose,
    );
    if (!choix) {
      res.status(404).json({ message: "Coiffure introuvable" });
      return;
    }
    res.status(201).json(choix);
  } catch (error) {
    console.error("Erreur lors de la creation du choix", error);
    res.status(500).json({ message: "Erreur lors de la creation du choix" });
  }
};

export const listMyChoixController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }
  res.status(200).json(await listMyChoix(req.user.id));
};

export const listAllChoixController: RequestHandler = async (_req, res) => {
  res.status(200).json(await listAllChoix());
};

export const getChoixController: RequestHandler = async (req, res) => {
  const id = typeof req.params.id === "string" ? req.params.id : null;
  if (!id) {
    res.status(400).json({ message: "Identifiant invalide" });
    return;
  }

  const choix = await getChoix(id);
  if (!choix) {
    res.status(404).json({ message: "Choix introuvable" });
    return;
  }
  res.status(200).json(choix);
};
