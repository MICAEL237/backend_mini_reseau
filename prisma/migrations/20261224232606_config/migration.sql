-- CreateEnum
CREATE TYPE "role" AS ENUM ('client', 'admin');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
