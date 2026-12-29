import "dotenv/config";
import argon2 from "argon2";
import prisma from "../src/config/prisma.js";
import {
  CLOUDINARY_FOLDERS,
  cloudinary,
  deleteCloudinaryAsset,
} from "../src/config/cloudinary.js";

/**
 * Seed de production :
 * - 2 comptes administrateurs
 * - 10 coiffures africaines populaires au Cameroun (Douala / Yaounde)
 *
 * Sources tarifaires (tarifs "a partir de", en FCFA, consultes le 29/12/2026) :
 * - KOUTIVA (plateforme camerounaise Douala & Yaounde) : https://koutiva.com/coiffure
 * - OLPHEGA (guide tresses Yaounde) : https://olphega.com/blog/guide-tresses-africaines-yaounde
 *
 * Images : Unsplash (credit photo sur KOUTIVA), importees sur le Cloudinary du projet
 * dans le dossier gigibeauty/coiffures pour garantir un hebergement fiable.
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
    slug: "box-braids",
    nom: "Box braids",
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
    nom: "Micro-tresses",
    prix: 30000,
    imageUrl:
      "https://images.unsplash.com/photo-1632828172055-942e6b7dd511?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "nattes-collees",
    nom: "Nattes collées (cornrows)",
    prix: 5000,
    imageUrl:
      "https://images.unsplash.com/photo-1650560884644-7713e21bd062?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "nattes-collees-motifs",
    nom: "Nattes collées à motifs (Fulani)",
    prix: 12000,
    imageUrl:
      "https://images.unsplash.com/photo-1768489134736-af8149e8fef1?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "vanilles-boheme",
    nom: "Vanilles bohème (twists)",
    prix: 18000,
    imageUrl:
      "https://images.unsplash.com/photo-1770182023641-def05e36a69e?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "fausses-locks",
    nom: "Fausses locks (faux locs)",
    prix: 20000,
    imageUrl:
      "https://images.unsplash.com/photo-1653263171082-73c98f40edd1?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "crochet-braids",
    nom: "Crochet braids",
    prix: 10000,
    imageUrl:
      "https://images.unsplash.com/photo-1588527962980-72746d95973e?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "bantu-knots",
    nom: "Bantu knots",
    prix: 6000,
    imageUrl:
      "https://images.unsplash.com/photo-1781274054513-6dad85ab6f20?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "chignon-ceremonie",
    nom: "Chignon de cérémonie",
    prix: 10000,
    imageUrl:
      "https://images.unsplash.com/photo-1533674639815-52f8aea1b132?auto=format&fit=crop&w=1000&q=80",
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
  console.log("--- Seed des coiffures ---");

  // Nettoyage des anciennes coiffures non liees a un choix de rendez-vous
  // afin que la table reflete exactement les 10 modeles choisis.
  const seedNames: string[] = COIFFURES.map((c) => c.nom);
  const staleCoiffures = await prisma.coiffure.findMany({
    where: {
      OR: [
        { nom: { notIn: seedNames } },
        { nom: null },
      ],
      choix: { none: {} },
    },
  });

  for (const stale of staleCoiffures) {
    await prisma.coiffure.delete({ where: { id: stale.id } });
    for (const image of stale.images) {
      await deleteCloudinaryAsset(image, "image");
    }
  }

  for (const coiffure of COIFFURES) {
    const imageUrl = await uploadSeedImage(coiffure.slug, coiffure.imageUrl);
    const existing = await prisma.coiffure.findFirst({
      where: { nom: coiffure.nom },
    });

    if (existing) {
      await prisma.coiffure.update({
        where: { id: existing.id },
        data: { prix: coiffure.prix, images: [imageUrl] },
      });
    } else {
      await prisma.coiffure.create({
        data: { nom: coiffure.nom, prix: coiffure.prix, images: [imageUrl] },
      });
    }

    console.log(`Coiffure prete : ${coiffure.nom} - ${coiffure.prix.toLocaleString("fr-FR")} FCFA`);
  }
};

const main = async () => {
  await seedAdmins();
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
