import { Router } from "express";
import { isAdmin } from "../../../middleware/is_admin.js";
import validateSchema from "../../../middleware/schema.js";
import {
  createCreneauController,
  createDisponibleController,
  deleteCreneauController,
  deleteDisponibleController,
  listCreneauxByDateController,
  listDisponibilitesController,
} from "../controllers/agenda.controller.js";
import {
  CreateCreneauSchema,
  CreateDisponibleSchema,
} from "../schemas/agenda.js";

export const disponibilitesRouter = Router();

disponibilitesRouter.get(
  "/disponibilites",
  listDisponibilitesController,
);
disponibilitesRouter.get(
  "/creneaux",
  listCreneauxByDateController,
);
disponibilitesRouter.get(
  "/creneaux/date/:date",
  listCreneauxByDateController,
);
disponibilitesRouter.get(
  "/disponibilites/date/:date/creneaux",
  listCreneauxByDateController,
);
disponibilitesRouter.post(
  "/disponibilites",
  isAdmin,
  validateSchema(CreateDisponibleSchema),
  createDisponibleController,
);
disponibilitesRouter.delete(
  "/disponibilites/:id",
  isAdmin,
  deleteDisponibleController,
);
disponibilitesRouter.post(
  "/disponibilites/:dateId/creneaux",
  isAdmin,
  validateSchema(CreateCreneauSchema),
  createCreneauController,
);
disponibilitesRouter.delete(
  "/creneaux/:creneauId",
  isAdmin,
  deleteCreneauController,
);
