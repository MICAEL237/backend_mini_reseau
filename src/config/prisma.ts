import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/index.js";
import "dotenv/config";
import { Pool, type PoolClient } from "pg";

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
  max: 5,
  // Ferme les connexions inactives avant que Neon / le proxy ne les coupe silencieusement.
  idleTimeoutMillis: 20_000,
  // Laisse a Neon le temps de reveiller le compute (cold start) et de negocier TLS.
  connectionTimeoutMillis: 30_000,
  // Recycle les connexions inactives toutes les 4 minutes.
  maxLifetimeSeconds: 240,
  // Sondes TCP keepalive pour detecter vite une socket coupee par le reseau.
  keepAlive: true,
  keepAliveInitialDelayMillis: 10_000,
});

pool.on("error", (error) => {
  console.warn("[prisma-pool] Erreur sur une connexion inactive du pool :", error.message);
});

const TRANSIENT_CONNECT_CODES = new Set([
  "ECONNRESET",
  "ETIMEDOUT",
  "EPIPE",
  "EAI_AGAIN",
  "08000",
  "08001",
  "08003",
  "08006",
  "57P01",
  "57P02",
  "57P03",
]);

const TRANSIENT_CONNECT_MESSAGES = [
  "Connection terminated due to connection timeout",
  "Connection terminated unexpectedly",
  "timeout exceeded when trying to connect",
  "terminating connection due to administrator command",
  "the database system is starting up",
  "the database system is in recovery mode",
];

function isTransientConnectError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: unknown; message?: unknown; cause?: unknown };
  if (typeof err.code === "string" && TRANSIENT_CONNECT_CODES.has(err.code)) {
    return true;
  }
  const message = typeof err.message === "string" ? err.message : "";
  if (TRANSIENT_CONNECT_MESSAGES.some((fragment) => message.includes(fragment))) {
    return true;
  }
  return err.cause ? isTransientConnectError(err.cause) : false;
}

// Retry uniquement a l'ouverture de connexion (aucune requete SQL n'a encore ete
// envoyee, donc aucun risque de rejouer une ecriture deja effectuee).
const MAX_CONNECT_RETRIES = 2;
const CONNECT_RETRY_BASE_DELAY_MS = 500;

const originalConnect = pool.connect.bind(pool);

pool.connect = ((
  callback?: (err: Error, client: PoolClient, done: (release?: unknown) => void) => void,
) => {
  if (typeof callback === "function") {
    const attemptConnect = (attempt: number): void => {
      originalConnect((err, client, done) => {
        if (!err || !isTransientConnectError(err) || attempt >= MAX_CONNECT_RETRIES) {
          callback(err as Error, client as PoolClient, done as (release?: unknown) => void);
          return;
        }
        const delayMs = CONNECT_RETRY_BASE_DELAY_MS * 2 ** attempt;
        console.warn(
          `[prisma-pool] Echec de connexion a la base (${err.message}), nouvel essai dans ${delayMs} ms...`,
        );
        setTimeout(() => attemptConnect(attempt + 1), delayMs);
      });
    };

    attemptConnect(0);
    return;
  }

  return (async () => {
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await (originalConnect as unknown as () => Promise<PoolClient>)();
      } catch (error) {
        if (!isTransientConnectError(error) || attempt >= MAX_CONNECT_RETRIES) {
          throw error;
        }
        const delayMs = CONNECT_RETRY_BASE_DELAY_MS * 2 ** attempt;
        const message = error instanceof Error ? error.message : String(error);
        console.warn(
          `[prisma-pool] Echec de connexion a la base (${message}), nouvel essai dans ${delayMs} ms...`,
        );
        await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
      }
    }
  })();
}) as typeof pool.connect;

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({
  adapter,
});

export default prisma;
