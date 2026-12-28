import prisma from "../../config/prisma.js";
import { ModelComment } from "../models/models.comment.js";

export const createPublicationComment = async (
  userId: string,
  publicationId: string,
  content: string,
) => {
  if (!await prisma.publication.findUnique({ where: { id: publicationId } })) {
    return null;
  }

  return ModelComment.create(userId, publicationId, content);
};

export const listPublicationComments = async (publicationId: string) => {
  if (!await prisma.publication.findUnique({ where: { id: publicationId } })) {
    return null;
  }

  return ModelComment.findByPublication(publicationId);
};

export const updatePublicationComment = async (
  commentId: string,
  userId: string,
  isAdmin: boolean,
  content: string,
) => {
  const comment = await ModelComment.findById(commentId);
  if (!comment) {
    return { status: 404 as const, message: "Commentaire introuvable" };
  }
  if (comment.userId !== userId && !isAdmin) {
    return { status: 403 as const, message: "Acces interdit" };
  }

  return {
    status: 200 as const,
    comment: await ModelComment.update(commentId, content),
  };
};

export const deletePublicationComment = async (
  commentId: string,
  userId: string,
  isAdmin: boolean,
) => {
  const comment = await ModelComment.findById(commentId);
  if (!comment) {
    return { status: 404 as const, message: "Commentaire introuvable" };
  }
  if (comment.userId !== userId && !isAdmin) {
    return { status: 403 as const, message: "Acces interdit" };
  }

  await ModelComment.delete(commentId);
  return { status: 200 as const, message: "Commentaire supprime" };
};
