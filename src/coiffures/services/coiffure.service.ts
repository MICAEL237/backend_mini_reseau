import {
  CLOUDINARY_FOLDERS,
  deleteCloudinaryAsset,
  uploadBufferToCloudinary,
} from "../../config/cloudinary.js";
import { ModelCoiffure } from "../models/models.coiffure.js";
import { notifyAllNewCoiffure } from "../../notifications/services/notification.service.js";

export const processCoiffureImages = async (
  files: Express.Multer.File[],
) => {
  const uploadedUrls: string[] = [];

  try {
    for (const file of files.slice(0, 3)) {
      if (!file.buffer || file.buffer.length === 0) {
        throw new Error("Une image envoyee est vide");
      }

      const uploaded = await uploadBufferToCloudinary(file.buffer, {
        folder: CLOUDINARY_FOLDERS.coiffures,
        resource_type: "image",
        format: "webp",
        transformation: [
          { width: 1920, height: 1080, crop: "limit", quality: 82 },
        ],
      });
      uploadedUrls.push(uploaded.url);
    }
  } catch (error) {
    await Promise.allSettled(
      uploadedUrls.map((url) => deleteCloudinaryAsset(url, "image")),
    );
    throw error;
  }

  return uploadedUrls;
};

export const deleteCoiffureFiles = async (images: string[]) => {
  await Promise.allSettled(
    images.map((image) => deleteCloudinaryAsset(image, "image")),
  );
};

export const createCoiffure = async (
  nom: string | undefined,
  images: string[],
  prix: number,
) => {
  const coiffure = await ModelCoiffure.create(nom, images, prix);

  await notifyAllNewCoiffure(coiffure).catch((error) => {
    console.error(
      "Erreur lors de l'envoi des notifications de nouvelle coiffure",
      error,
    );
  });

  return coiffure;
};

export const listCoiffures = () => ModelCoiffure.findAll();
export const getCoiffure = (id: string) => ModelCoiffure.findById(id);
export const updateCoiffure = (
  id: string,
  data: { nom?: string | null; images?: string[]; prix?: number },
) => ModelCoiffure.update(id, data);
export const deleteCoiffure = (id: string) => ModelCoiffure.delete(id);
