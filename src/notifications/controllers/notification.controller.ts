import type { RequestHandler } from "express";
import { ModelNotification } from "../models/models.notification.js";

export const listNotificationsController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  try {
    const [notifications, unreadCount] = await Promise.all([
      ModelNotification.findByUser(req.user.id),
      ModelNotification.countUnread(req.user.id),
    ]);

    res.status(200).json({ notifications, unreadCount });
  } catch (error) {
    console.error("Erreur lors de la recuperation des notifications", error);
    res.status(500).json({ message: "Erreur lors de la recuperation des notifications" });
  }
};

export const markNotificationAsReadController: RequestHandler = async (
  req,
  res,
) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  const id = req.params.id;
  if (typeof id !== "string" || !id) {
    res.status(400).json({ message: "Identifiant invalide" });
    return;
  }

  try {
    const notification = await ModelNotification.markAsRead(id, req.user.id);
    if (!notification) {
      res.status(404).json({ message: "Notification introuvable" });
      return;
    }

    res.status(200).json(notification);
  } catch (error) {
    console.error("Erreur lors de la mise a jour de la notification", error);
    res.status(500).json({ message: "Erreur lors de la mise a jour de la notification" });
  }
};

export const markAllNotificationsAsReadController: RequestHandler = async (
  req,
  res,
) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  try {
    const result = await ModelNotification.markAllAsRead(req.user.id);
    res.status(200).json({
      message: "Notifications marquees comme lues",
      count: result.count,
    });
  } catch (error) {
    console.error("Erreur lors de la mise a jour des notifications", error);
    res.status(500).json({ message: "Erreur lors de la mise a jour des notifications" });
  }
};
