/*
  Warnings:

  - Added the required column `mainCity` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `workStyle` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "interests" TEXT[],
ADD COLUMN     "mainCity" TEXT NOT NULL,
ADD COLUMN     "workStyle" TEXT NOT NULL;
