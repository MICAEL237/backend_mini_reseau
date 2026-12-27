import { Router } from "express";
import validateSchema from "../../../middleware/schema.js";
import { verifyUser } from "../../../middleware/verify_user.js";
import { meController } from "../controllers/me.controller.js";
import { updatePasswordController } from "../controllers/update_password.controller.js";
import { UpdatePasswordSchema } from "../schemas/update_password.js";

export const usersRouter = Router();

usersRouter.get("/me", verifyUser, meController);
usersRouter.patch(
  "/password",
  verifyUser,
  validateSchema(UpdatePasswordSchema),
  updatePasswordController,
);
