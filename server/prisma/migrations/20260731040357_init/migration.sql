-- CreateEnum
CREATE TYPE "PlaceCategory" AS ENUM ('SHRINE', 'TEMPLE', 'THEME_PARK', 'MUSEUM', 'SHOPPING', 'SCENIC_SPOT');

-- CreateTable
CREATE TABLE "Place" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "category" "PlaceCategory" NOT NULL,
    "openTime" TIMESTAMP(3),
    "closeTime" TIMESTAMP(3),
    "ticketRequired" BOOLEAN NOT NULL,
    "ticketUrl" TEXT,
    "officialWebsite" TEXT NOT NULL,
    "goshuinOpenTime" TIMESTAMP(3),
    "goshuinCloseTime" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Place_pkey" PRIMARY KEY ("id")
);
