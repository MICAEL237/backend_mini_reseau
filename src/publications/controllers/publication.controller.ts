import type { RequestHandler } from "express";
import { deleteCloudinaryAsset } from "../../config/cloudinary.js";
import {
  createPublication,
  deletePublication,
  getPublication,
  listPublications,
  processPublicationMedia,
  updatePublication,
} from "../services/publication.service.js";

export const createPublicationController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  const files = req.files;
  const file =
    files && !Array.isArray(files)
      ? (files.media?.[0] ?? files.image?.[0])
      : undefined;

  if (!file) {
    res.status(400).json({ message: "Une image ou une video est obligatoire" });
    return;
  }

  try {
    const description =
      typeof req.body.description === "string" && req.body.description.trim()
        ? req.body.description.trim()
        : undefined;

    const media = await processPublicationMedia(file);

    let publication;
    try {
      publication = await createPublication(
        req.user.id,
        media.image,
        media.mediaType,
        description,
      );
    } catch (createError) {
      await deleteCloudinaryAsset(
        media.image,
        media.mediaType === "video" ? "video" : "image",
      );
      throw createError;
    }

    res.status(201).json(publication);
  } catch (error) {
    console.error("Erreur lors de la creation de la publication", error);
    res.status(500).json({
      message: "Erreur lors de la creation de la publication",
    });
  }
};

export const listPublicationsController: RequestHandler = async (_req, res) => {
  try {
    res.status(200).json(await listPublications());
  } catch (error) {
    console.error("Erreur lors de la recuperation des publications", error);
    res.status(500).json({
      message: "Erreur lors de la recuperation des publications",
    });
  }
};

export const getPublicationController: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id;
    if (Array.isArray(id)) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }

    const publication = await getPublication(id);
    if (!publication) {
      res.status(404).json({ message: "Publication introuvable" });
      return;
    }

    res.status(200).json(publication);
  } catch (error) {
    console.error("Erreur lors de la recuperation de la publication", error);
    res.status(500).json({
      message: "Erreur lors de la recuperation de la publication",
    });
  }
};

export const deletePublicationController: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id;
    if (Array.isArray(id)) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }

    const publication = await deletePublication(id);
    if (!publication) {
      res.status(404).json({ message: "Publication introuvable" });
      return;
    }

    res.status(200).json({ message: "Publication supprimee" });
  } catch (error) {
    console.error("Erreur lors de la suppression de la publication", error);
    res.status(500).json({
      message: "Erreur lors de la suppression de la publication",
    });
  }
};

export const updatePublicationController: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id;
    if (Array.isArray(id)) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }

    let media: { image: string; mediaType: "image" | "video" } | undefined;
    const files = req.files;
    if (files && !Array.isArray(files)) {
      const file = files.media?.[0] ?? files.image?.[0];
      if (file) {
        media = await processPublicationMedia(file);
      }
    }

    const description =
      typeof req.body.description === "string"
        ? req.body.description.trim() || null
        : undefined;

    const publication = await updatePublication(id, description, media);
    if (!publication) {
      if (media) {
        await deleteCloudinaryAsset(
          media.image,
          media.mediaType === "video" ? "video" : "image",
        );
      }
      res.status(404).json({ message: "Publication introuvable" });
      return;
    }

    res.status(200).json(publication);
  } catch (error) {
    console.error("Erreur lors de la modification de la publication", error);
    res.status(500).json({
      message: "Erreur lors de la modification de la publication",
    });
  }
};
