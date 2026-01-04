-- CreateTable
CREATE TABLE "ItineraryTransport" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "itineraryId" INTEGER NOT NULL,
    "dayIndex" INTEGER NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "fromLatitude" REAL NOT NULL,
    "fromLongitude" REAL NOT NULL,
    "toLatitude" REAL NOT NULL,
    "toLongitude" REAL NOT NULL,
    "transportMode" TEXT NOT NULL,
    "estimatedDuration" TEXT,
    "estimatedCost" REAL,
    "isReserved" BOOLEAN NOT NULL DEFAULT false,
    "reservationNotes" TEXT,
    "googleDistance" TEXT,
    "googleDuration" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ItineraryTransport_itineraryId_fkey" FOREIGN KEY ("itineraryId") REFERENCES "Itinerary" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
