import { Router } from "express";
import { coiffuresCrudRouter } from "./coiffures.router.js";
import { disponibilitesRouter } from "./disponibilites.router.js";
import { rendezVousRouter } from "./rendez-vous.router.js";
import { choixRouter } from "./choix.router.js";

export const coiffuresRouter = Router();

coiffuresRouter.use("/", disponibilitesRouter);
coiffuresRouter.use("/", rendezVousRouter);
coiffuresRouter.use("/", choixRouter);
coiffuresRouter.use("/", coiffuresCrudRouter);
