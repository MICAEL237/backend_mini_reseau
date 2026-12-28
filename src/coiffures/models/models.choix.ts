import prisma from "../../config/prisma.js";

export class ModelChoix {
  static async create(
    userId: string,
    coiffureId: string,
    prixPropose: number,
  ) {
    return prisma.choix.create({
      data: { userId, coiffureId, prixPropose },
      include: {
        coiffure: true,
        rendezVous: { include: { date: true, creneau: true } },
      },
    });
  }

  static async findById(id: string) {
    return prisma.choix.findUnique({
      where: { id },
      include: {
        coiffure: true,
        rendezVous: { include: { date: true, creneau: true } },
        user: { omit: { password: true } },
      },
    });
  }

  static async findByUser(userId: string) {
    return prisma.choix.findMany({
      where: { userId },
      include: {
        coiffure: true,
        rendezVous: { include: { date: true, creneau: true } },
      },
      orderBy: { createAt: "desc" },
    });
  }

  static async findAll() {
    return prisma.choix.findMany({
      include: {
        coiffure: true,
        rendezVous: { include: { date: true, creneau: true } },
        user: { omit: { password: true } },
      },
      orderBy: { createAt: "desc" },
    });
  }
}
