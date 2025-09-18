-- CreateTable
CREATE TABLE "Run" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "storyId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "providers" TEXT NOT NULL,
    "logs" TEXT,
    "resultPath" TEXT
);
