import type { RequestHandler } from "express";
import { updatePassword } from "../services/update_password.service.js";

export const updatePasswordController: RequestHandler = async (req, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Utilisateur non authentifie" });
      return;
    }

    const result = await updatePassword(req.user.id, req.body);

    if (!result.success) {
      res.status(result.status).json({ message: result.message });
      return;
    }

    res.status(200).json({ message: result.message });
  } catch (error) {
    console.error("Erreur lors du changement de mot de passe", error);
    res.status(500).json({
      message: "Erreur lors du changement de mot de passe",
    });
  }
};
