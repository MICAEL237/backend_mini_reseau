import { Router } from "express";
import { isAdmin } from "../../../middleware/is_admin.js";
import validateSchema from "../../../middleware/schema.js";
import {
  allRendezVousController,
  attachChoixController,
  createRendezVousController,
  getRendezVousDetailsController,
  myRendezVousController,
  updateRendezVousStatusController,
} from "../controllers/agenda.controller.js";
import {
  AttachChoixSchema,
  CreateRendezVousSchema,
  UpdateRendezVousStatusSchema,
} from "../schemas/agenda.js";

export const rendezVousRouter = Router();

rendezVousRouter.post(
  "/rendez-vous",
  validateSchema(CreateRendezVousSchema),
  createRendezVousController,
);
rendezVousRouter.get("/rendez-vous/me", myRendezVousController);
rendezVousRouter.get("/rendez-vous", isAdmin, allRendezVousController);
rendezVousRouter.get(
  "/rendez-vous/:id",
  getRendezVousDetailsController,
);
rendezVousRouter.patch(
  "/rendez-vous/:id/choix",
  validateSchema(AttachChoixSchema),
  attachChoixController,
);
rendezVousRouter.patch(
  "/rendez-vous/:id/status",
  isAdmin,
  validateSchema(UpdateRendezVousStatusSchema),
  updateRendezVousStatusController,
);
rendezVousRouter.patch(
  "/rendez-vous/:id",
  isAdmin,
  validateSchema(UpdateRendezVousStatusSchema),
  updateRendezVousStatusController,
);
