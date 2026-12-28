-- CreateEnum
CREATE TYPE "RendezVousStatus" AS ENUM ('valide', 'confirmer', 'refuser');

-- AlterTable
ALTER TABLE "rendez_vous" ADD COLUMN     "commentaire" TEXT,
ADD COLUMN     "status" "RendezVousStatus" NOT NULL DEFAULT 'valide';
