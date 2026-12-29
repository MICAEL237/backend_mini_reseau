import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../utils/tokens.js";
import { ModelAuth } from "../models/models.auth.js";
import type { LoginResult } from "./login.service.js";

export type RefreshResult =
  | LoginResult
  | { success: false; message: string };

export const refreshTokens = async (
  token?: string,
): Promise<RefreshResult> => {
  if (!token) {
    return {
      success: false,
      message: "Refresh token manquant",
    };
  }

  try {
    const payload = await verifyRefreshToken(token);
    const user = await ModelAuth.findById(payload.id);

    if (!user) {
      return {
        success: false,
        message: "Utilisateur introuvable ou session invalide",
      };
    }

    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role as "client" | "admin",
    };

    const [accessToken, refreshToken] = await Promise.all([
      signAccessToken(tokenPayload),
      signRefreshToken(tokenPayload),
    ]);

    return {
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role as "client" | "admin",
        profil_picture: user.profil_picture,
      },
    };
  } catch {
    return {
      success: false,
      message: "Refresh token invalide ou expire",
    };
  }
};
