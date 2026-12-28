import {
  CLOUDINARY_FOLDERS,
  deleteCloudinaryAsset,
  uploadBufferToCloudinary,
} from "../../config/cloudinary.js";
import { ModelPublication } from "../models/models.publication.js";
import { notifyAllNewPublication } from "../../notifications/services/notification.service.js";

export const processPublicationMedia = async (
  file: Express.Multer.File,
): Promise<{ image: string; mediaType: "image" | "video" }> => {
  if (!file.buffer || file.buffer.length === 0) {
    throw new Error("Le fichier envoye est vide");
  }

  if (file.mimetype.startsWith("image/")) {
    const uploaded = await uploadBufferToCloudinary(file.buffer, {
      folder: CLOUDINARY_FOLDERS.publications,
      resource_type: "image",
      format: "webp",
      transformation: [
        { width: 1920, height: 1080, crop: "limit", quality: 82 },
      ],
    });

    return { image: uploaded.url, mediaType: "image" };
  }

  if (file.mimetype.startsWith("video/")) {
    // Cloudinary heberge et sert directement la video (streaming adaptatif disponible).
    const uploaded = await uploadBufferToCloudinary(file.buffer, {
      folder: CLOUDINARY_FOLDERS.publications,
      resource_type: "video",
    });

    return { image: uploaded.url, mediaType: "video" };
  }

  throw new Error("Le fichier doit etre une image ou une video");
};

export const createPublication = async (
  userId: string,
  image: string,
  mediaType: "image" | "video",
  description?: string,
) => {
  const publication = await ModelPublication.create(
    userId,
    image,
    mediaType,
    description,
  );

  await notifyAllNewPublication(publication).catch((error) => {
    console.error(
      "Erreur lors de l'envoi des notifications de nouvelle publication",
      error,
    );
  });

  return publication;
};

export const listPublications = async () => {
  return ModelPublication.findAll();
};

export const getPublication = async (id: string) => {
  return ModelPublication.findById(id);
};

export const deletePublication = async (id: string) => {
  const publication = await ModelPublication.findById(id);
  if (!publication) {
    return null;
  }

  await ModelPublication.delete(id);

  await deleteCloudinaryAsset(
    publication.image,
    publication.mediaType === "video" ? "video" : "image",
  );

  return publication;
};

export const updatePublication = async (
  id: string,
  description: string | null | undefined,
  media?: { image: string; mediaType: "image" | "video" },
) => {
  const publication = await ModelPublication.findById(id);
  if (!publication) {
    return null;
  }

  const data: {
    description?: string | null;
    image?: string;
    mediaType?: "image" | "video";
  } = {};

  if (description !== undefined) {
    data.description = description;
  }
  if (media) {
    data.image = media.image;
    data.mediaType = media.mediaType;
  }

  const updated = await ModelPublication.update(id, data);

  if (media && media.image !== publication.image) {
    await deleteCloudinaryAsset(
      publication.image,
      publication.mediaType === "video" ? "video" : "image",
    );
  }

  return updated;
};
