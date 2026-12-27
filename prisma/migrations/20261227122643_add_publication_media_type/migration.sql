-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('image', 'video');

-- AlterTable
ALTER TABLE "Publication" ADD COLUMN     "mediaType" "MediaType" NOT NULL DEFAULT 'image';
