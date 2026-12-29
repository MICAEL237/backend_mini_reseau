import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authRouter } from "./auth/routes/router.js";
import { usersRouter } from "./users/routes/router.js";
import { publicationsRouter } from "./publications/routes/router.js";
import { verifyUser } from "../middleware/verify_user.js";
import { getPublicationController } from "./publications/controllers/publication.controller.js";
import { isAdmin } from "../middleware/is_admin.js";
import prisma from "./config/prisma.js";
import { coiffuresRouter } from "./coiffures/routes/router.js";
import { ModelCoiffure } from "./coiffures/models/models.coiffure.js";
import { getCoiffureController } from "./coiffures/controllers/coiffure.controller.js";
import { notificationsRouter } from "./notifications/routes/router.js";
import { getAllowedOrigins } from "./config/cors.js";

export const app = express();

app.use(
  helmet({
    // Le front (origine distincte) charge les images servies depuis /uploads.
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

// Necessaire derriere un reverse proxy (Render, Railway, Vercel...) pour les cookies Secure.
app.set("trust proxy", 1);

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: getAllowedOrigins(),
    credentials: true,
  }),
);
app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: "ok",
      database: "connected",
      environment: process.env.NODE_ENV ?? "development",
    });
  } catch {
    res.status(503).json({ status: "error", database: "disconnected" });
  }
});
app.use("/auth", authRouter);
// En production, tous les fichiers sont servis depuis Cloudinary.
if (process.env.NODE_ENV !== "production") {
  app.use("/uploads", express.static("uploads"));
}
app.get("/publications/:id", getPublicationController);
app.get("/public/coiffures", async (_req, res) => {
  try {
    res.status(200).json(await ModelCoiffure.findAll());
  } catch (error) {
    console.error("Erreur lors de la recuperation des coiffures publiques", error);
    res.status(500).json({ message: "Erreur lors de la recuperation des coiffures" });
  }
});
// Detail public d'une coiffure : uniquement ses champs de base (pas de choix ni de rendez-vous).
app.get("/public/coiffures/:id", getCoiffureController);
app.get("/admin/stats", verifyUser, isAdmin, async (_req, res) => {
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
      roles: { admins, clients },
    });
  } catch (error) {
    console.error("Erreur lors du calcul des statistiques", error);
    res.status(500).json({
      message: "Erreur lors du calcul des statistiques",
    });
  }
});

app.use(verifyUser)
app.use("/users", usersRouter);
app.use("/publications", publicationsRouter);
app.use("/coiffures", coiffuresRouter);
app.use("/notifications", notificationsRouter);

