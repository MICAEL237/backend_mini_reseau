import prisma from "../../config/prisma.js";
import { SALON_LIEU } from "../constants.js";

export class ModelAgenda {
  static async findDisponibleById(id: string) {
    return prisma.disponible.findUnique({
      where: { id },
      include: { creneaux: true },
    });
  }

  static async findCreneauById(id: string) {
    return prisma.creneau.findUnique({
      where: { id },
      include: { disponible: true, rendezVous: true },
    });
  }

  static async findDisponibilites() {
    return prisma.disponible.findMany({
      include: {
        creneaux: {
          include: {
            rendezVous: { select: { id: true } },
          },
          orderBy: { heureDebut: "asc" },
        },
      },
      orderBy: { date: "asc" },
    });
  }

  static async findCreneauxByDate(date: string) {
    return prisma.disponible.findUnique({
      where: { date },
      include: {
        creneaux: {
          include: {
            rendezVous: { select: { id: true, status: true } },
          },
          orderBy: { heureDebut: "asc" },
        },
      },
    });
  }

  static async createDisponible(date: string) {
    return prisma.disponible.create({ data: { date } });
  }

  static async deleteDisponible(id: string) {
    return prisma.disponible.delete({ where: { id } });
  }

  static async createCreneau(
    disponibleId: string,
    heureDebut: string,
    heureFin: string,
  ) {
    return prisma.creneau.create({
      data: { disponibleId, heureDebut, heureFin },
    });
  }

  static async deleteCreneau(id: string) {
    return prisma.creneau.delete({ where: { id } });
  }

  static async createRendezVous(
    dateId: string,
    creneauId: string,
    userId: string,
    choixId?: string,
    lieu?: string,
  ) {
    return prisma.rendezVous.create({
      data: {
        dateId,
        creneauId,
        userId,
        choixId: choixId ?? null,
        lieu: lieu?.trim() || SALON_LIEU.libelleComplet,
      },
      include: {
        date: true,
        creneau: true,
        user: { omit: { password: true } },
        choix: { include: { coiffure: true } },
      },
    });
  }

  static async findRendezVousByUser(userId: string) {
    return prisma.rendezVous.findMany({
      where: { userId },
      include: {
        date: true,
        creneau: true,
        choix: { include: { coiffure: true } },
      },
      orderBy: { createAt: "desc" },
    });
  }

  static async findAllRendezVous() {
    return prisma.rendezVous.findMany({
      include: {
        date: true,
        creneau: true,
        user: { omit: { password: true } },
        choix: { include: { coiffure: true } },
      },
      orderBy: { createAt: "desc" },
    });
  }

  static async findRendezVousById(id: string) {
    return prisma.rendezVous.findUnique({
      where: { id },
      include: {
        date: true,
        creneau: true,
        user: { omit: { password: true } },
        choix: { include: { coiffure: true } },
      },
    });
  }

  static async updateRendezVousStatus(
    id: string,
    status: "valide" | "confirmer" | "refuser",
    commentaire?: string | null,
  ) {
    return prisma.rendezVous.update({
      where: { id },
      data: {
        status,
        ...(commentaire !== undefined ? { commentaire } : {}),
      },
      include: {
        date: true,
        creneau: true,
        user: { omit: { password: true } },
        choix: { include: { coiffure: true } },
      },
    });
  }
}
