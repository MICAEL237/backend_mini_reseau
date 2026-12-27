import type { Request, RequestHandler, Response } from "express";
import { registerUser } from "../services/register.service.js";

export const registerController: RequestHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const result = await registerUser(req.body);

    if (!result.success) {
      res.status(409).json({ message: result.message });
      return;
    }

    res.status(201).json({ message: result.message });
  } catch (error) {
    console.error("Erreur lors de l'inscription", error);
    res.status(500).json({
      message: "Erreur lors de l'inscription",
    });
  }
};
