import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import ffmpeg from "fluent-ffmpeg";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import { ModelPublication } from "../models/models.publication.js";

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

const removeFile = (filePath: string) => {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

export const processPublicationMedia = async (
  file: Express.Multer.File,
): Promise<{ image: string; mediaType: "image" | "video" }> => {
  if (file.mimetype.startsWith("image/")) {
    const outputPath = path.join(
      "uploads",
      "publications",
      `${randomUUID()}.webp`,
    );

    await sharp(file.path)
      .rotate()
      .resize({
        width: 1920,
        height: 1080,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toFile(outputPath);

    removeFile(file.path);
    return { image: outputPath, mediaType: "image" };
  }

  if (file.mimetype.startsWith("video/")) {
    const outputPath = path.join(
      "uploads",
      "publications",
      `${randomUUID()}.mp4`,
    );

    await new Promise<void>((resolve, reject) => {
      ffmpeg(file.path)
        .outputOptions([
          "-c:v libx264",
          "-preset medium",
          "-crf 28",
          "-vf scale='min(1280,iw):-2'",
          "-c:a aac",
          "-b:a 128k",
          "-movflags +faststart",
        ])
        .format("mp4")
        .save(outputPath)
        .on("end", () => resolve())
        .on("error", (error) => reject(error));
    });

    removeFile(file.path);
    return { image: outputPath, mediaType: "video" };
  }

  removeFile(file.path);
  throw new Error("Le fichier doit etre une image ou une video");
};

export const createPublication = async (
  userId: string,
  image: string,
  mediaType: "image" | "video",
  description?: string,
) => {
  return ModelPublication.create(userId, image, mediaType, description);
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

  const absolutePath = path.resolve(publication.image);
  if (fs.existsSync(absolutePath)) {
    fs.unlinkSync(absolutePath);
  }

  return publication;
};
