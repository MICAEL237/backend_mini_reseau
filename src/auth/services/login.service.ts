import argon2 from "argon2";
import { signAccessToken, signRefreshToken } from "../../utils/tokens.js";
import { ModelAuth } from "../models/models.auth.js";
import type { loginType } from "../schemas/login.js";

export type LoginResult =
  | {
      success: true;
      accessToken: string;
      refreshToken: string;
      user: {
        id: string;
        nom: string;
        prenom: string | null;
        email: string;
        role: "client" | "admin";
        profil_picture: string | null;
      };
    }
  | { success: false; message: string };

export const loginUser = async ({
  email,
  password,
}: loginType): Promise<LoginResult> => {
  const user = await ModelAuth.findByEmail(email);

  if (!user) {
    return {
      success: false,
      message: "Email ou mot de passe incorrect",
    };
  }

  const passwordMatches = await argon2.verify(user.password, password);

  if (!passwordMatches) {
    return {
      success: false,
      message: "Email ou mot de passe incorrect",
    };
  }

  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken(payload),
    signRefreshToken(payload),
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
      role: user.role,
      profil_picture: user.profil_picture,
    },
  };
};
