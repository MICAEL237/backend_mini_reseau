import { Router } from "express";
import multer from "multer";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { isAdmin } from "../../../middleware/is_admin.js";
import {
  createPublicationController,
  deletePublicationController,
  getPublicationController,
  listPublicationsController,
} from "../controllers/publication.controller.js";

fs.mkdirSync("uploads/publications", { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, "uploads/publications");
  },
  filename: (_req, file, callback) => {
    const extension = file.originalname.split(".").pop()?.toLowerCase();
    callback(null, `${randomUUID()}${extension ? `.${extension}` : ""}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (
      !file.mimetype.startsWith("image/") &&
      !file.mimetype.startsWith("video/")
    ) {
      callback(new Error("Seules les images et les videos sont autorisees"));
      return;
    }
    callback(null, true);
  },
});

export const publicationsRouter = Router();

publicationsRouter.get("/", listPublicationsController);
publicationsRouter.get("/:id", getPublicationController);
publicationsRouter.post(
  "/",
  isAdmin,
  upload.fields([
    { name: "media", maxCount: 1 },
    { name: "image", maxCount: 1 },
  ]),
  createPublicationController,
);
publicationsRouter.delete("/:id", isAdmin, deletePublicationController);
