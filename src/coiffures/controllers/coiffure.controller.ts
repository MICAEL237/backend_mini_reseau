import type { RequestHandler } from "express";
import { ModelCoiffure } from "../models/models.coiffure.js";
import {
  createCoiffure,
  deleteCoiffure,
  deleteCoiffureFiles,
  getCoiffure,
  listCoiffures,
  processCoiffureImages,
  updateCoiffure,
} from "../services/coiffure.service.js";

export const listCoiffuresController: RequestHandler = async (_req, res) => {
  try {
    res.status(200).json(await listCoiffures());
  } catch (error) {
    console.error("Erreur lors de la recuperation des coiffures", error);
    res.status(500).json({ message: "Erreur lors de la recuperation des coiffures" });
  }
};

export const getCoiffureController: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }
    const coiffure = await getCoiffure(id);
    if (!coiffure) {
      res.status(404).json({ message: "Coiffure introuvable" });
      return;
    }
    res.status(200).json(coiffure);
  } catch (error) {
    console.error("Erreur lors de la recuperation de la coiffure", error);
    res.status(500).json({ message: "Erreur lors de la recuperation de la coiffure" });
  }
};

export const createCoiffureController: RequestHandler = async (req, res) => {
  try {
    const files = req.files;
    const uploadedFiles = files && !Array.isArray(files)
      ? Object.values(files).flat()
      : Array.isArray(files)
        ? files
        : [];
    if (uploadedFiles.length === 0) {
      res.status(400).json({ message: "Au moins une image est obligatoire" });
      return;
    }

    const images = await processCoiffureImages(uploadedFiles.slice(0, 3));
    try {
      const nom =
        typeof req.body.nom === "string" && req.body.nom.trim()
          ? req.body.nom.trim()
          : undefined;
      const prix = Number(req.body.prix);

      const coiffure = await createCoiffure(nom, images, prix);
      res.status(201).json(coiffure);
    } catch (createError) {
      await deleteCoiffureFiles(images);
      throw createError;
    }
  } catch (error) {
    console.error("Erreur lors de la creation de la coiffure", error);
    res.status(500).json({ message: "Erreur lors de la creation de la coiffure" });
  }
};

export const updateCoiffureController: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }
    const existing = await ModelCoiffure.findById(id);
    if (!existing) {
      res.status(404).json({ message: "Coiffure introuvable" });
      return;
    }

    const data: { nom?: string | null; images?: string[]; prix?: number } = {};
    if (typeof req.body.nom === "string") {
      data.nom = req.body.nom.trim() || null;
    }
    if (req.body.prix !== undefined && req.body.prix !== "") {
      data.prix = Number(req.body.prix);
    }

    const files = req.files;
    const uploadedFiles = files && !Array.isArray(files)
      ? Object.values(files).flat()
      : Array.isArray(files)
        ? files
        : [];
    if (uploadedFiles.length > 0) {
      data.images = await processCoiffureImages(uploadedFiles.slice(0, 3));
    }

    const coiffure = await updateCoiffure(id, data);
    if (data.images) await deleteCoiffureFiles(existing.images);
    res.status(200).json(coiffure);
  } catch (error) {
    console.error("Erreur lors de la modification de la coiffure", error);
    res.status(500).json({ message: "Erreur lors de la modification de la coiffure" });
  }
};

export const deleteCoiffureController: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }
    const existing = await ModelCoiffure.findById(id);
    if (!existing) {
      res.status(404).json({ message: "Coiffure introuvable" });
      return;
    }
    await deleteCoiffure(id);
    await deleteCoiffureFiles(existing.images);
    res.status(200).json({ message: "Coiffure supprimee" });
  } catch (error) {
    console.error("Erreur lors de la suppression de la coiffure", error);
    res.status(500).json({ message: "Erreur lors de la suppression de la coiffure" });
  }
};
