import prisma from "../../config/prisma.js";

export class ModelPublication {
  static async create(
    userId: string,
    image: string,
    mediaType: "image" | "video",
    description?: string,
  ) {
    return prisma.publication.create({
      data: { userId, image, mediaType, description },
      include: { user: { omit: { password: true } } },
    });
  }

  static async findAll() {
    return prisma.publication.findMany({
      include: { user: { omit: { password: true } } },
      orderBy: { createAt: "desc" },
    });
  }

  static async findById(id: string) {
    return prisma.publication.findUnique({
      where: { id },
      include: { user: { omit: { password: true } } },
    });
  }

  static async delete(id: string) {
    return prisma.publication.delete({ where: { id } });
  }
}
