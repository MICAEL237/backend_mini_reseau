import { Router } from "express";
import multer from "multer";
import { isAdmin } from "../../../middleware/is_admin.js";
import validateSchema from "../../../middleware/schema.js";
import {
  createCoiffureController,
  deleteCoiffureController,
  getCoiffureController,
  listCoiffuresController,
  updateCoiffureController,
} from "../controllers/coiffure.controller.js";
import {
  CreateCoiffureSchema,
  UpdateCoiffureSchema,
} from "../schemas/coiffure.js";

const coiffureUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 3 },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      callback(new Error("Les fichiers doivent etre des images"));
      return;
    }
    callback(null, true);
  },
});

export const coiffuresCrudRouter = Router();

coiffuresCrudRouter.get("/", listCoiffuresController);
coiffuresCrudRouter.get("/:id", getCoiffureController);
coiffuresCrudRouter.post(
  "/",
  isAdmin,
  coiffureUpload.array("images", 3),
  validateSchema(CreateCoiffureSchema),
  createCoiffureController,
);
coiffuresCrudRouter.patch(
  "/:id",
  isAdmin,
  coiffureUpload.array("images", 3),
  validateSchema(UpdateCoiffureSchema),
  updateCoiffureController,
);
coiffuresCrudRouter.delete("/:id", isAdmin, deleteCoiffureController);
