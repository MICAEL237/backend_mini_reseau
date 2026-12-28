import prisma from "../../config/prisma.js";
import { ModelChoix } from "../models/models.choix.js";

export const createChoix = async (
  userId: string,
  coiffureId: string,
  prixPropose: number,
) => {
  const coiffure = await prisma.coiffure.findUnique({
    where: { id: coiffureId },
  });
  if (!coiffure) {
    return null;
  }

  return ModelChoix.create(userId, coiffureId, prixPropose);
};

export const listMyChoix = (userId: string) =>
  ModelChoix.findByUser(userId);

export const listAllChoix = () => ModelChoix.findAll();

export const getChoix = (id: string) => ModelChoix.findById(id);
