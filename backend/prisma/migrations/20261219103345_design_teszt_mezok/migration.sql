/*
  Warnings:

  - You are about to drop the column `mustChangePassword` on the `User` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[resetToken]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "paymentInitiated" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Settings" ADD COLUMN     "isAutoClose" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isManualClosed" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "revolutLink" TEXT;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "mustChangePassword",
ADD COLUMN     "resetToken" TEXT,
ADD COLUMN     "resetTokenExpiry" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "User_resetToken_key" ON "User"("resetToken");
