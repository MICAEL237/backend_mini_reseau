import prisma from "../../config/prisma.js";

export class ModelLike {
  static async toggle(userId: string, publicationId: string) {
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_publicationId: { userId, publicationId },
      },
    });

    if (existingLike) {
      await prisma.like.delete({
        where: { id: existingLike.id },
      });
      return { liked: false };
    }

    await prisma.like.create({
      data: { userId, publicationId },
    });
    return { liked: true };
  }

  static async count(publicationId: string) {
    return prisma.like.count({ where: { publicationId } });
  }

  static async status(userId: string, publicationId: string) {
    const like = await prisma.like.findUnique({
      where: {
        userId_publicationId: { userId, publicationId },
      },
    });
    return Boolean(like);
  }
}
