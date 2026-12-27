import type { Request, RequestHandler, Response } from "express";
import { loginUser } from "../services/login.service.js";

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

    const cookieOptions = {
      httpOnly: true,
      secure: true,
      sameSite: "none" as const,
    };

    res.cookie("access_token", result.accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });
    res.cookie("refresh_token", result.refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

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
