import argon2 from "argon2";
import { ModelUsers } from "../../users/models/models.user.js";
import type { userType } from "../schemas/register.js";

export type RegisterResult =
  | { success: true; message: string }
  | { success: false; message: string };

export const registerUser = async (
  user: userType,
): Promise<RegisterResult> => {
  const existingUser = await ModelUsers.ExistingUser(user.email);

  if (existingUser) {
    return {
      success: false,
      message: "Cette adresse email est deja utilisee",
    };
  }

  const password = await argon2.hash(user.password);

  await ModelUsers.regidter({
    ...user,
    password,
  });

  const createdUser = await ModelUsers.ExistingUser(user.email);

  if (!createdUser) {
    throw new Error("La creation de l'utilisateur a echoue");
  }

  return {
    success: true,
    message: "Utilisateur inscrit avec succes",
  };
};
