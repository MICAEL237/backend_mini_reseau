import "dotenv/config";
import argon2 from "argon2";
import prisma from "../src/config/prisma.js";
import {
  CLOUDINARY_FOLDERS,
  cloudinary,
  deleteCloudinaryAsset,
  extractCloudinaryPublicId,
} from "../src/config/cloudinary.js";

/**
 * Seed de production :
 * - 2 comptes administrateurs
 * - Exactement 10 tresses africaines / camerounaises (Douala / Yaounde),
 *   exclusivement des coiffures tressees : aucune coiffure europeenne ou autre style.
 *
 * Sources tarifaires (tarifs "a partir de", en FCFA, consultes le 29/12/2026) :
 * - KOUTIVA (plateforme camerounaise Douala & Yaounde) : https://koutiva.com/coiffure
 * - OLPHEGA (guide tresses Yaounde) : https://olphega.com/blog/guide-tresses-africaines-yaounde
 *
 * Images : photos libres Unsplash / Pexels de tresses africaines, importees sur
 * le Cloudinary du projet dans le dossier gigibeauty/coiffures.
 */

const ADMIN_USERS = [
  {
    nom: "Kouba",
    prenom: "Giletta",
    email: "gilettakoub02@gmail.com",
    password: process.env.SEED_GILETTA_PASSWORD ?? "Giletta@2026",
  },
  {
    nom: "Lienou",
    prenom: "Micael",
    email: "lienoumicael@gmail.com",
    password: process.env.SEED_MICAEL_PASSWORD ?? "Micael@2026",
  },
];

const COIFFURES = [
  {
    slug: "nattes-collees-camerounaises",
    nom: "Nattes collées camerounaises",
    prix: 5000,
    imageUrl:
      "https://images.unsplash.com/photo-1650560884644-7713e21bd062?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "shuku-camerounais",
    nom: "Shuku camerounais",
    prix: 10000,
    imageUrl:
      "https://images.unsplash.com/photo-1768489134736-af8149e8fef1?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "tresses-fulani",
    nom: "Tresses Fulani (Peules)",
    prix: 12000,
    imageUrl:
      "https://images.pexels.com/photos/11268999/pexels-photo-11268999.jpeg?auto=compress&cs=tinysrgb&w=1000",
  },
  {
    slug: "ghana-braids",
    nom: "Ghana braids (tresses ghanéennes)",
    prix: 12000,
    imageUrl:
      "https://images.pexels.com/photos/7195814/pexels-photo-7195814.jpeg?auto=compress&cs=tinysrgb&w=1000",
  },
  {
    slug: "box-braids",
    nom: "Box braids (tresses carrées)",
    prix: 15000,
    imageUrl:
      "https://images.unsplash.com/photo-1572955304332-bf714bd49add?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "knotless-braids",
    nom: "Knotless braids (tresses sans nœud)",
    prix: 20000,
    imageUrl:
      "https://images.unsplash.com/photo-1663851071150-b6617bbee927?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "micro-tresses",
    nom: "Micro-tresses africaines",
    prix: 30000,
    imageUrl:
      "https://images.unsplash.com/photo-1632828172055-942e6b7dd511?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "tresses-vanilles",
    nom: "Tresses vanilles (twists)",
    prix: 15000,
    imageUrl:
      "https://images.unsplash.com/photo-1770182023641-def05e36a69e?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "tresses-au-crochet",
    nom: "Tresses au crochet",
    prix: 10000,
    imageUrl:
      "https://images.unsplash.com/photo-1588527962980-72746d95973e?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "tresses-collees-a-motifs",
    nom: "Tresses collées à motifs tribaux",
    prix: 8000,
    imageUrl:
      "https://images.pexels.com/photos/6910806/pexels-photo-6910806.jpeg?auto=compress&cs=tinysrgb&w=1000",
  },
] as const;

const seedAdmins = async () => {
  console.log("--- Seed des administrateurs ---");
  for (const admin of ADMIN_USERS) {
    const passwordHash = await argon2.hash(admin.password);
    const user = await prisma.user.upsert({
      where: { email: admin.email },
      update: {
        nom: admin.nom,
        prenom: admin.prenom,
        role: "admin",
        password: passwordHash,
      },
      create: {
        nom: admin.nom,
        prenom: admin.prenom,
        email: admin.email,
        role: "admin",
        password: passwordHash,
      },
      select: { id: true, nom: true, prenom: true, email: true, role: true },
    });
    console.log(`Admin pret : ${user.prenom} ${user.nom} <${user.email}> (${user.role})`);
  }
};

/**
 * Supprime toutes les coiffures existantes et toutes les photos du dossier
 * Cloudinary des coiffures (y compris les images orphelines).
 * Les rendez-vous sont conserves : seul le lien vers un ancien choix est detache.
 */
const resetCoiffures = async () => {
  console.log("--- Nettoyage des anciennes coiffures et photos ---");

  await prisma.rendezVous.updateMany({
    where: { choixId: { not: null } },
    data: { choixId: null },
  });
  await prisma.choix.deleteMany();

  const existingCoiffures = await prisma.coiffure.findMany({
    select: { images: true },
  });
  const imageUrls = existingCoiffures.flatMap((coiffure) => coiffure.images);
  await prisma.coiffure.deleteMany();

  const publicIds = new Set<string>();
  for (const url of imageUrls) {
    const parsed = url.startsWith("http") ? extractCloudinaryPublicId(url) : null;
    if (parsed) publicIds.add(parsed.publicId);
  }

  // Recupere aussi les images orphelines presentes dans le dossier Cloudinary.
  try {
    const resources = await cloudinary.api.resources({
      type: "upload",
      prefix: `${CLOUDINARY_FOLDERS.coiffures}/`,
      max_results: 500,
    });
    for (const resource of resources.resources) {
      publicIds.add(resource.public_id);
    }
  } catch (error) {
    console.error("Erreur lors du listing des images Cloudinary", error);
  }

  for (const publicId of publicIds) {
    await deleteCloudinaryAsset(publicId, "image");
  }
  console.log(`${existingCoiffures.length} coiffures et ${publicIds.size} photos supprimees.`);
};

const uploadSeedImage = async (slug: string, imageUrl: string): Promise<string> => {
  const result = await cloudinary.uploader.upload(imageUrl, {
    folder: CLOUDINARY_FOLDERS.coiffures,
    public_id: `seed-${slug}`,
    overwrite: true,
    invalidate: true,
    resource_type: "image",
    format: "webp",
    transformation: [
      { width: 800, height: 800, crop: "fill", gravity: "auto", quality: 82 },
    ],
  });
  return result.secure_url;
};

const seedCoiffures = async () => {
  console.log("--- Seed des 10 tresses africaines / camerounaises ---");

  for (const coiffure of COIFFURES) {
    const imageUrl = await uploadSeedImage(coiffure.slug, coiffure.imageUrl);
    await prisma.coiffure.create({
      data: { nom: coiffure.nom, prix: coiffure.prix, images: [imageUrl] },
    });
    console.log(`Coiffure prete : ${coiffure.nom} - ${coiffure.prix.toLocaleString("fr-FR")} FCFA`);
  }

  const total = await prisma.coiffure.count();
  if (total !== COIFFURES.length) {
    throw new Error(`Attendu ${COIFFURES.length} coiffures, trouve ${total}`);
  }
};

const main = async () => {
  await seedAdmins();
  await resetCoiffures();
  await seedCoiffures();
};

main()
  .catch((error) => {
    console.error("Erreur lors du seed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
