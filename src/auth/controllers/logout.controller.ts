import type { RequestHandler } from "express";
import { clearAuthCookies } from "../utils/cookies.js";

export const logoutController: RequestHandler = (req, res) => {
  clearAuthCookies(res, req);
  res.status(200).json({ message: "Deconnexion reussie" });
};
