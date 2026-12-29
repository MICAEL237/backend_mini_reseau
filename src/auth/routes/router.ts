import { Router } from "express";
import { loginRateLimiter } from "../../../middleware/login_rate_limit.js";
import validateSchema from "../../../middleware/schema.js";
import { verifyUser } from "../../../middleware/verify_user.js";
import { isAdmin } from "../../../middleware/is_admin.js";
import { loginController } from "../controllers/login.controller.js";
import { logoutController } from "../controllers/logout.controller.js";
import { refreshController } from "../controllers/refresh.controller.js";
import { registerController } from "../controllers/register.controller.js";
import { LoginSchema } from "../schemas/login.js";
import { UserSchema } from "../schemas/register.js";
import prisma from "../../config/prisma.js";

export const authRouter = Router();

authRouter.post(
  "/login",
  loginRateLimiter,
  validateSchema(LoginSchema),
  loginController,
);
authRouter.post("/register", validateSchema(UserSchema), registerController);
authRouter.post("/refresh", refreshController);
authRouter.post("/logout", logoutController);
authRouter.get("/admin", verifyUser, isAdmin, (_req, res) => {
  res.status(200).json({ message: "Acces administrateur autorise" });
});
authRouter.get("/admin/stats", verifyUser, isAdmin, async (_req, res) => {
  try {
    const [users, publications, likes, comments, admins, clients] =
      await Promise.all([
        prisma.user.count(),
        prisma.publication.count(),
        prisma.like.count(),
        prisma.comment.count(),
        prisma.user.count({ where: { role: "admin" } }),
        prisma.user.count({ where: { role: "client" } }),
      ]);

    res.status(200).json({
      users,
      publications,
      likes,
      comments,
      roles: {
        admins,
        clients,
      },
    });
  } catch (error) {
    console.error("Erreur lors du calcul des statistiques", error);
    res.status(500).json({
      message: "Erreur lors du calcul des statistiques",
    });
  }
});
