import { Router } from "express";
import validateSchema from "../../../middleware/schema.js";
import { verifyUser } from "../../../middleware/verify_user.js";
import { meController } from "../controllers/me.controller.js";
import { updatePasswordController } from "../controllers/update_password.controller.js";
import { UpdatePasswordSchema } from "../schemas/update_password.js";
import multer from "multer";
import { isAdmin } from "../../../middleware/is_admin.js";
import {
  deleteUserController,
  updateProfileController,
} from "../controllers/profile.controller.js";

export const usersRouter = Router();

usersRouter.get("/me", verifyUser, meController);
usersRouter.patch(
  "/password",
  verifyUser,
  validateSchema(UpdatePasswordSchema),
  updatePasswordController,
);

const profileUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      callback(new Error("La photo de profil doit etre une image"));
      return;
    }
    callback(null, true);
  },
});

usersRouter.patch(
  "/me/profile",
  verifyUser,
  profileUpload.single("profil_picture"),
  updateProfileController,
);
usersRouter.delete("/:id", verifyUser, isAdmin, deleteUserController);
