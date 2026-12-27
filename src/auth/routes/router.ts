import { Router } from "express";
import validateSchema from "../../../middleware/schema.js";
import { verifyUser } from "../../../middleware/verify_user.js";
import { isAdmin } from "../../../middleware/is_admin.js";
import { loginController } from "../controllers/login.controller.js";
import { registerController } from "../controllers/register.controller.js";
import { LoginSchema } from "../schemas/login.js";
import { UserSchema } from "../schemas/register.js";

export const authRouter = Router();

authRouter.post("/login", validateSchema(LoginSchema), loginController);
authRouter.post("/register", validateSchema(UserSchema), registerController);
authRouter.get("/admin", verifyUser, isAdmin, (_req, res) => {
  res.status(200).json({ message: "Acces administrateur autorise" });
});
