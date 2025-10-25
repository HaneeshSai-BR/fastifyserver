/*
  Warnings:

  - You are about to drop the column `imageId` on the `ImageGenerated` table. All the data in the column will be lost.
  - Added the required column `imageUrl` to the `ImageGenerated` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ImageGenerated" DROP COLUMN "imageId",
ADD COLUMN     "errorMessage" TEXT,
ADD COLUMN     "imageUrl" TEXT NOT NULL,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'pending';

-- AlterTable
ALTER TABLE "PromptRequest" ADD COLUMN     "logoUrl" TEXT,
ADD COLUMN     "productImageUrl" TEXT;
