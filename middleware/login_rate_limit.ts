import { rateLimit } from "express-rate-limit";

// Fenetre de 24 heures, 5 echecs de connexion maximum par IP avant blocage.
export const loginRateLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: 5,
  // Seules les connexions sans succes (statut >= 400) sont comptabilisees.
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message:
      "Trop de tentatives de connexion echouees. Veuillez reessayer dans 24 heures.",
  },
});
