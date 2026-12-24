-- CreateEnum
CREATE TYPE "ItemCategory" AS ENUM ('ATTRACTION', 'RESTAURANT', 'HOTEL', 'TRANSPORT', 'OTHER');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('NOT_NEEDED', 'PENDING', 'CONFIRMED');

-- CreateTable
CREATE TABLE "Trip" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Trip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ItineraryItem" (
    "id" SERIAL NOT NULL,
    "tripId" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "order" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "category" "ItemCategory" NOT NULL,
    "startTime" TEXT,
    "endTime" TEXT,
    "cost" INTEGER NOT NULL DEFAULT 0,
    "note" TEXT,
    "bookingStatus" "BookingStatus" NOT NULL DEFAULT 'NOT_NEEDED',
    "bookingNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ItineraryItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ItineraryItem_tripId_date_order_idx" ON "ItineraryItem"("tripId", "date", "order");

-- AddForeignKey
ALTER TABLE "ItineraryItem" ADD CONSTRAINT "ItineraryItem_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;
