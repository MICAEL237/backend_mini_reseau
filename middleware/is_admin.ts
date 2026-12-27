import type { RequestHandler } from "express";

export const isAdmin: RequestHandler = (req, res, next) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  if (req.user.role !== "admin") {
    res.status(403).json({ message: "Acces interdit" });
    return;
  }

  next();
};
