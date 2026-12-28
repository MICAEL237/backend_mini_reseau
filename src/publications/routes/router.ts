import { Router } from "express";
import multer from "multer";
import { isAdmin } from "../../../middleware/is_admin.js";
import {
  createPublicationController,
  deletePublicationController,
  listPublicationsController,
  updatePublicationController,
} from "../controllers/publication.controller.js";
import {
  createCommentController,
  deleteCommentController,
  getLikeStatusController,
  listCommentsController,
  toggleLikeController,
  updateCommentController,
} from "../controllers/social.controller.js";
import validateSchema from "../../../middleware/schema.js";
import {
  CreateCommentSchema,
  UpdateCommentSchema,
} from "../schemas/comment.js";

// Les fichiers transitent en memoire puis sont envoyes directement sur Cloudinary.
const upload = multer({
  storage: multer.memoryStorage(),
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
publicationsRouter.post("/:id/like", toggleLikeController);
publicationsRouter.get("/:id/like", getLikeStatusController);
publicationsRouter.get("/:id/comments", listCommentsController);
publicationsRouter.post(
  "/:id/comments",
  validateSchema(CreateCommentSchema),
  createCommentController,
);
publicationsRouter.patch(
  "/comments/:commentId",
  validateSchema(UpdateCommentSchema),
  updateCommentController,
);
publicationsRouter.delete("/comments/:commentId", deleteCommentController);
publicationsRouter.post(
  "/",
  isAdmin,
  upload.fields([
    { name: "media", maxCount: 1 },
    { name: "image", maxCount: 1 },
  ]),
  createPublicationController,
);
publicationsRouter.patch(
  "/:id",
  isAdmin,
  upload.fields([
    { name: "media", maxCount: 1 },
    { name: "image", maxCount: 1 },
  ]),
  updatePublicationController,
);
publicationsRouter.delete("/:id", isAdmin, deletePublicationController);
