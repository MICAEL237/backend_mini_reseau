import { Router } from "express";
import {
  listNotificationsController,
  markAllNotificationsAsReadController,
  markNotificationAsReadController,
} from "../controllers/notification.controller.js";

export const notificationsRouter = Router();

notificationsRouter.get("/", listNotificationsController);
notificationsRouter.patch(
  "/read-all",
  markAllNotificationsAsReadController,
);
notificationsRouter.patch("/:id/read", markNotificationAsReadController);
