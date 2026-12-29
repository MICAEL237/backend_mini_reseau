import prisma from "../../config/prisma.js";
import type { Prisma } from "../../../generated/prisma/index.js";

export type NotificationPayloadInput = {
  type:
    | "rendez_vous_cree"
    | "rendez_vous_statut"
    | "nouvelle_publication"
    | "nouvelle_coiffure";
  title: string;
  message: string;
  data?: Prisma.InputJsonValue;
};

export class ModelNotification {
  static async createForUsers(
    userIds: string[],
    payload: NotificationPayloadInput,
  ) {
    const uniqueUserIds = [...new Set(userIds)];
    if (uniqueUserIds.length === 0) return [];

    // Chaque notification utilisateur est independante : on les insere en
    // parallele sur des connexions distinctes du pool plutot que de lancer des
    // requetes simultanees sur une seule connexion de transaction.
    return Promise.all(
      uniqueUserIds.map((userId) =>
        prisma.notification.create({
          data: {
            userId,
            type: payload.type,
            title: payload.title,
            message: payload.message,
            data: payload.data,
          },
        }),
      ),
    );
  }

  static async findByUser(userId: string, limit = 50) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createAt: "desc" },
      take: limit,
    });
  }

  static async countUnread(userId: string) {
    return prisma.notification.count({
      where: { userId, read: false },
    });
  }

  static async markAsRead(id: string, userId: string) {
    const result = await prisma.notification.updateMany({
      where: { id, userId },
      data: { read: true },
    });

    if (result.count === 0) return null;

    return prisma.notification.findUnique({ where: { id } });
  }

  static async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }

  static async findRecipientIds(role?: "admin" | "client") {
    const users = await prisma.user.findMany({
      where: role ? { role } : undefined,
      select: { id: true },
    });
    return users.map((user) => user.id);
  }
}
