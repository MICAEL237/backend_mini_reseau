import prisma from "../../config/prisma.js";

export class ModelComment {
  static async create(userId: string, publicationId: string, content: string) {
    return prisma.comment.create({
      data: { userId, publicationId, content },
      include: { user: { omit: { password: true } } },
    });
  }

  static async findByPublication(publicationId: string) {
    return prisma.comment.findMany({
      where: { publicationId },
      include: { user: { omit: { password: true } } },
      orderBy: { createAt: "asc" },
    });
  }

  static async findById(id: string) {
    return prisma.comment.findUnique({
      where: { id },
      include: { user: { omit: { password: true } } },
    });
  }

  static async update(id: string, content: string) {
    return prisma.comment.update({
      where: { id },
      data: { content },
      include: { user: { omit: { password: true } } },
    });
  }

  static async delete(id: string) {
    return prisma.comment.delete({ where: { id } });
  }
}
