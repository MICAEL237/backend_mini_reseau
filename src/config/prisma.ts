import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/index.js";
import "dotenv/config";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL n'est pas definie dans les variables d'environnement");
}

const isCloudDatabase =
  connectionString.includes("neon.tech") || /sslmode=(require|verify-full|verify-ca)/i.test(connectionString);

const pool = new Pool({
  connectionString,
  // En production sur Neon (ou toute URL avec sslmode=require), on force SSL.
  ssl: isCloudDatabase ? { rejectUnauthorized: true } : undefined,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 15_000,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({
  adapter,
});

export default prisma;
