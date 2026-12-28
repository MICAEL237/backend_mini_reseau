/*
  Warnings:

  - Added the required column `choixId` to the `rendez_vous` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "rendez_vous" ADD COLUMN     "choixId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "choix" (
    "id" TEXT NOT NULL,
    "prixPropose" DECIMAL(10,2) NOT NULL,
    "createAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "coiffureId" TEXT NOT NULL,

    CONSTRAINT "choix_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "choix_userId_idx" ON "choix"("userId");

-- CreateIndex
CREATE INDEX "choix_coiffureId_idx" ON "choix"("coiffureId");

-- CreateIndex
CREATE INDEX "rendez_vous_choixId_idx" ON "rendez_vous"("choixId");

-- AddForeignKey
ALTER TABLE "rendez_vous" ADD CONSTRAINT "rendez_vous_choixId_fkey" FOREIGN KEY ("choixId") REFERENCES "choix"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "choix" ADD CONSTRAINT "choix_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "choix" ADD CONSTRAINT "choix_coiffureId_fkey" FOREIGN KEY ("coiffureId") REFERENCES "coiffures"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
