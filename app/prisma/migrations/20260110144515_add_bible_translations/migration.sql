-- CreateTable
CREATE TABLE "BibleTranslation" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "languageCode" TEXT NOT NULL,
    "description" TEXT,
    "copyright" TEXT,
    "isPublicDomain" BOOLEAN NOT NULL DEFAULT false,
    "fileUrl" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "verseCount" INTEGER,
    "bookCount" INTEGER NOT NULL DEFAULT 66,
    "hasRedLetter" BOOLEAN NOT NULL DEFAULT false,
    "sampleVerses" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BibleTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserBibleDownload" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "translationId" TEXT NOT NULL,
    "downloadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastAccessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserBibleDownload_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BibleTranslation_code_key" ON "BibleTranslation"("code");

-- CreateIndex
CREATE INDEX "UserBibleDownload_userId_idx" ON "UserBibleDownload"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserBibleDownload_userId_translationId_key" ON "UserBibleDownload"("userId", "translationId");

-- AddForeignKey
ALTER TABLE "UserBibleDownload" ADD CONSTRAINT "UserBibleDownload_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserBibleDownload" ADD CONSTRAINT "UserBibleDownload_translationId_fkey" FOREIGN KEY ("translationId") REFERENCES "BibleTranslation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
