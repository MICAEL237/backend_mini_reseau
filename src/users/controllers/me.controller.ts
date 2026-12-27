import type { RequestHandler } from "express";
import { ModelUsers } from "../models/models.user.js";

export const meController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  try {
    const user = await ModelUsers.ExistingUser(req.user.email);

    if (!user) {
      res.status(404).json({ message: "Utilisateur introuvable" });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Erreur lors de la recuperation de l'utilisateur", error);
    res.status(500).json({
      message: "Erreur lors de la recuperation de l'utilisateur",
    });
  }
};
