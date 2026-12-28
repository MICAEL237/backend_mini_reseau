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
      include: {
        user: { omit: { password: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  static async findAll() {
    return prisma.publication.findMany({
      orderBy: { createAt: "desc" },
      include: {
        user: { omit: { password: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  static async findById(id: string) {
    return prisma.publication.findUnique({
      where: { id },
      include: {
        user: { omit: { password: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  static async delete(id: string) {
    return prisma.publication.delete({ where: { id } });
  }

  static async update(
    id: string,
    data: {
      description?: string | null;
      image?: string;
      mediaType?: "image" | "video";
    },
  ) {
    return prisma.publication.update({
      where: { id },
      data,
      include: {
        user: { omit: { password: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });
  }
}
