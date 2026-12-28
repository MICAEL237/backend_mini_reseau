import { Router } from "express";
import { isAdmin } from "../../../middleware/is_admin.js";
import validateSchema from "../../../middleware/schema.js";
import {
  createChoixController,
  getChoixController,
  listAllChoixController,
  listMyChoixController,
} from "../controllers/choix.controller.js";
import { CreateChoixSchema } from "../schemas/choix.js";

export const choixRouter = Router();

choixRouter.post(
  "/choix",
  validateSchema(CreateChoixSchema),
  createChoixController,
);
choixRouter.get("/choix/me", listMyChoixController);
choixRouter.get("/choix", isAdmin, listAllChoixController);
choixRouter.get("/choix/:id", getChoixController);
