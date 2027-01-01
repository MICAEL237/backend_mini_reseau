import "dotenv/config";
import { v2 as cloudinary, type UploadApiOptions } from "cloudinary";

const configureCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
};

// Configure au chargement (les variables sont disponibles grace a dotenv/config ci-dessus).
configureCloudinary();

export const CLOUDINARY_FOLDERS = {
  publications: "gigibeauty/publications",
  coiffures: "gigibeauty/coiffures",
  profiles: "gigibeauty/profiles",
} as const;

export const assertCloudinaryConfigured = () => {
  // S'assure que la config reflète les variables d'environnement actuelles
  // (important quand le module est importe avant le chargement de dotenv).
  configureCloudinary();

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw new Error(
      "Configuration Cloudinary manquante (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)",
    );
  }
};

export const uploadBufferToCloudinary = (
  buffer: Buffer,
  options: UploadApiOptions = {},
): Promise<{ url: string; publicId: string }> => {
  assertCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "image",
        ...options,
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Echec de l'envoi vers Cloudinary"));
          return;
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );

    stream.end(buffer);
  });
};

export const extractCloudinaryPublicId = (
  url: string,
): { publicId: string; resourceType: "image" | "video" | "raw" } | null => {
  if (!url || !url.includes("res.cloudinary.com")) return null;

  const match = url.match(
    /res\.cloudinary\.com\/[^/]+\/(image|video|raw)\/upload\/(?:[^/]+\/v\d+\/|v\d+\/)?(.+)$/i,
  );
  if (!match) return null;

  const resourceType = match[1].toLowerCase() as "image" | "video" | "raw";
  const publicId = match[2].replace(/\.[a-z0-9]+$/i, "");
  return publicId ? { publicId, resourceType } : null;
};

/**
 * Supprime un fichier heberge sur Cloudinary sans jamais faire echouer
 * l'action principale (suppression en base deja effectuee).
 */
export const deleteCloudinaryAsset = async (
  urlOrPublicId: string | null | undefined,
  fallbackResourceType: "image" | "video" = "image",
): Promise<void> => {
  if (!urlOrPublicId) return;

  try {
    const parsed = urlOrPublicId.startsWith("http")
      ? extractCloudinaryPublicId(urlOrPublicId)
      : { publicId: urlOrPublicId, resourceType: fallbackResourceType };

    if (!parsed) return;

    await cloudinary.uploader.destroy(parsed.publicId, {
      resource_type: parsed.resourceType || fallbackResourceType,
      invalidate: true,
    });
  } catch (error) {
    console.error("Erreur lors de la suppression du fichier Cloudinary", error);
  }
};

export { cloudinary };
