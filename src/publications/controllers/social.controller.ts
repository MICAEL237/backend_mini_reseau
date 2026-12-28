import type { RequestHandler } from "express";
import {
  createPublicationComment,
  deletePublicationComment,
  listPublicationComments,
  updatePublicationComment,
} from "../services/comment.service.js";
import {
  getPublicationLikeStatus,
  togglePublicationLike,
} from "../services/like.service.js";

const getPathParam = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : null;

export const toggleLikeController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  try {
    const publicationId = getPathParam(req.params.id);
    if (!publicationId) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }

    const result = await togglePublicationLike(req.user.id, publicationId);
    if (!result) {
      res.status(404).json({ message: "Publication introuvable" });
      return;
    }
    res.status(200).json(result);
  } catch (error) {
    console.error("Erreur lors du like de la publication", error);
    res.status(500).json({ message: "Erreur lors du like de la publication" });
  }
};

export const getLikeStatusController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  try {
    const publicationId = getPathParam(req.params.id);
    if (!publicationId) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }

    const result = await getPublicationLikeStatus(req.user.id, publicationId);
    if (!result) {
      res.status(404).json({ message: "Publication introuvable" });
      return;
    }
    res.status(200).json(result);
  } catch (error) {
    console.error("Erreur lors de la recuperation du like", error);
    res.status(500).json({ message: "Erreur lors de la recuperation du like" });
  }
};

export const listCommentsController: RequestHandler = async (req, res) => {
  try {
    const publicationId = getPathParam(req.params.id);
    if (!publicationId) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }

    const comments = await listPublicationComments(publicationId);
    if (!comments) {
      res.status(404).json({ message: "Publication introuvable" });
      return;
    }
    res.status(200).json(comments);
  } catch (error) {
    console.error("Erreur lors de la recuperation des commentaires", error);
    res.status(500).json({
      message: "Erreur lors de la recuperation des commentaires",
    });
  }
};

export const createCommentController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  try {
    const publicationId = getPathParam(req.params.id);
    if (!publicationId) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }

    const comment = await createPublicationComment(
      req.user.id,
      publicationId,
      req.body.content,
    );
    if (!comment) {
      res.status(404).json({ message: "Publication introuvable" });
      return;
    }
    res.status(201).json(comment);
  } catch (error) {
    console.error("Erreur lors de la creation du commentaire", error);
    res.status(500).json({
      message: "Erreur lors de la creation du commentaire",
    });
  }
};

export const updateCommentController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  try {
    const commentId = getPathParam(req.params.commentId);
    if (!commentId) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }

    const result = await updatePublicationComment(
      commentId,
      req.user.id,
      req.user.role === "admin",
      req.body.content,
    );

    if ("comment" in result) {
      res.status(result.status).json(result.comment);
      return;
    }
    res.status(result.status).json({ message: result.message });
  } catch (error) {
    console.error("Erreur lors de la modification du commentaire", error);
    res.status(500).json({
      message: "Erreur lors de la modification du commentaire",
    });
  }
};

export const deleteCommentController: RequestHandler = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  try {
    const commentId = getPathParam(req.params.commentId);
    if (!commentId) {
      res.status(400).json({ message: "Identifiant invalide" });
      return;
    }

    const result = await deletePublicationComment(
      commentId,
      req.user.id,
      req.user.role === "admin",
    );
    res.status(result.status).json({ message: result.message });
  } catch (error) {
    console.error("Erreur lors de la suppression du commentaire", error);
    res.status(500).json({
      message: "Erreur lors de la suppression du commentaire",
    });
  }
};
