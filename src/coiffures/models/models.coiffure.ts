import prisma from "../../config/prisma.js";

export class ModelCoiffure {
  static async create(nom: string | undefined, images: string[], prix: number) {
    return prisma.coiffure.create({
      data: { nom, images, prix },
    });
  }

  static async findAll() {
    return prisma.coiffure.findMany({ orderBy: { createAt: "desc" } });
  }

  static async findById(id: string) {
    return prisma.coiffure.findUnique({ where: { id } });
  }

  static async update(
    id: string,
    data: { nom?: string | null; images?: string[]; prix?: number },
  ) {
    return prisma.coiffure.update({ where: { id }, data });
  }

  static async delete(id: string) {
    return prisma.coiffure.delete({ where: { id } });
  }
}
