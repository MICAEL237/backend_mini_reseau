import prisma from "../../config/prisma.js";
import { ModelLike } from "../models/models.like.js";

export const togglePublicationLike = async (
  userId: string,
  publicationId: string,
) => {
  if (!await prisma.publication.findUnique({ where: { id: publicationId } })) {
    return null;
  }

  const result = await ModelLike.toggle(userId, publicationId);
  const count = await ModelLike.count(publicationId);

  return { ...result, count };
};

export const getPublicationLikeStatus = async (
  userId: string,
  publicationId: string,
) => {
  if (!await prisma.publication.findUnique({ where: { id: publicationId } })) {
    return null;
  }

  return {
    liked: await ModelLike.status(userId, publicationId),
    count: await ModelLike.count(publicationId),
  };
};
