import prisma from "../../config/prisma.js";
import {
  CLOUDINARY_FOLDERS,
  deleteCloudinaryAsset,
  uploadBufferToCloudinary,
} from "../../config/cloudinary.js";
import { ModelUsers } from "../models/models.user.js";

export const processProfilePicture = async (file: Express.Multer.File) => {
  if (!file.buffer || file.buffer.length === 0) {
    throw new Error("La photo de profil envoyee est vide");
  }

  const uploaded = await uploadBufferToCloudinary(file.buffer, {
    folder: CLOUDINARY_FOLDERS.profiles,
    resource_type: "image",
    format: "webp",
    transformation: [
      { width: 512, height: 512, crop: "fill", gravity: "auto", quality: 82 },
    ],
  });

  return uploaded.url;
};

export const updateUserProfile = async (
  userId: string,
  nom: string | undefined,
  prenom: string | undefined,
  profilePicture: string | undefined,
) => {
  const existing = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!existing) {
    return null;
  }

  const data: {
    nom?: string;
    prenom?: string;
    profil_picture?: string;
  } = {};
  if (nom !== undefined) data.nom = nom;
  if (prenom !== undefined) data.prenom = prenom;
  if (profilePicture !== undefined) data.profil_picture = profilePicture;

  const updated = await ModelUsers.updateProfile(userId, data);

  if (
    profilePicture &&
    existing.profil_picture &&
    existing.profil_picture !== profilePicture
  ) {
    await deleteCloudinaryAsset(existing.profil_picture, "image");
  }

  return updated;
};
