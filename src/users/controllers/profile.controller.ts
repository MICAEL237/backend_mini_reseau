import type { RequestHandler } from "express";
import prisma from "../../config/prisma.js";
import { processProfilePicture, updateUserProfile } from "../services/profile.service.js";
import { ModelUsers } from "../models/models.user.js";
import { deleteCloudinaryAsset } from "../../config/cloudinary.js";

export const updateProfileController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  try {
    let profilePicture: string | undefined;
    if (req.file) {
      profilePicture = await processProfilePicture(req.file);
    }

    const nom =
      typeof req.body.nom === "string" && req.body.nom.trim()
        ? req.body.nom.trim()
        : undefined;
    const prenom =
      typeof req.body.prenom === "string" && req.body.prenom.trim()
        ? req.body.prenom.trim()
        : undefined;

    const user = await updateUserProfile(
      req.user.id,
      nom,
      prenom,
      profilePicture,
    );
    if (!user) {
      res.status(404).json({ message: "Utilisateur introuvable" });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Erreur lors de la modification du profil", error);
    res.status(500).json({
      message: "Erreur lors de la modification du profil",
    });
  }
};

export const deleteUserController: RequestHandler = async (req, res) => {
  const id = req.params.id;
  if (typeof id !== "string") {
    res.status(400).json({ message: "Identifiant invalide" });
    return;
  }

  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      res.status(404).json({ message: "Utilisateur introuvable" });
      return;
    }

    await ModelUsers.delete(id);
    await deleteCloudinaryAsset(user.profil_picture, "image");
    res.status(200).json({ message: "Utilisateur supprime" });
  } catch (error) {
    console.error("Erreur lors de la suppression de l'utilisateur", error);
    res.status(500).json({
      message: "Erreur lors de la suppression de l'utilisateur",
    });
  }
};
