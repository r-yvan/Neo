-- AlterTable
ALTER TABLE "users" ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "locationLabel" TEXT,
ADD COLUMN     "locationUpdatedAt" TIMESTAMP(3),
ADD COLUMN     "longitude" DOUBLE PRECISION,
ADD COLUMN     "mapNote" TEXT,
ADD COLUMN     "showOnMap" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "users_showOnMap_latitude_longitude_idx" ON "users"("showOnMap", "latitude", "longitude");

