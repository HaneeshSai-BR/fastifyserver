/*
  Warnings:

  - You are about to drop the column `bookingId` on the `Bookings` table. All the data in the column will be lost.
  - You are about to drop the column `spotId` on the `ParkingSpot` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `Users` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "public"."Bookings_bookingId_key";

-- DropIndex
DROP INDEX "public"."Users_userId_key";

-- AlterTable
ALTER TABLE "Bookings" DROP COLUMN "bookingId";

-- AlterTable
ALTER TABLE "ParkingSpot" DROP COLUMN "spotId";

-- AlterTable
ALTER TABLE "Users" DROP COLUMN "userId";
