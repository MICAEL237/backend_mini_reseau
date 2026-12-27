import argon2 from "argon2";
import { ModelUsers } from "../models/models.user.js";
import type { UpdatePasswordType } from "../schemas/update_password.js";

export type UpdatePasswordResult =
  | { success: true; message: string }
  | { success: false; status: 400 | 404; message: string };

export const updatePassword = async (
  id: string,
  data: UpdatePasswordType,
): Promise<UpdatePasswordResult> => {
  const user = await ModelUsers.findById(id);

  if (!user) {
    return { success: false, status: 404, message: "Utilisateur introuvable" };
  }

  const passwordMatches = await argon2.verify(user.password, data.oldPassword);

  if (!passwordMatches) {
    return {
      success: false,
      status: 400,
      message: "Mot de passe actuel incorrect",
    };
  }

  const password = await argon2.hash(data.newPassword);
  await ModelUsers.updatePassword(id, password);

  return {
    success: true,
    message: "Mot de passe mis a jour avec succes",
  };
};
