import type { Request, RequestHandler, Response } from "express";
import { loginUser } from "../services/login.service.js";
import { setAuthCookies } from "../utils/cookies.js";

export const loginController: RequestHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const result = await loginUser(req.body);

    if (!result.success) {
      res.status(401).json({ message: result.message });
      return;
    }

    setAuthCookies(
      res,
      {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      },
      req,
    );

    res.status(200).json({
      message: "Connexion reussie",
      user: result.user,
    });
  } catch (error) {
    console.error("Erreur lors de la connexion", error);
    res.status(500).json({
      message: "Erreur lors de la connexion",
    });
  }
};
