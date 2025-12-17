-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "scope" TEXT,
    "expires" DATETIME,
    "accessToken" TEXT NOT NULL,
    "userId" BIGINT,
    "firstName" TEXT,
    "lastName" TEXT,
    "email" TEXT,
    "accountOwner" BOOLEAN NOT NULL DEFAULT false,
    "locale" TEXT,
    "collaborator" BOOLEAN DEFAULT false,
    "emailVerified" BOOLEAN DEFAULT false,
    "refreshToken" TEXT,
    "refreshTokenExpires" DATETIME
);

-- CreateTable
CREATE TABLE "AppSettings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "headingType" TEXT NOT NULL DEFAULT 'h2',
    "headingColor" TEXT NOT NULL DEFAULT '#000000',
    "headingFontFamily" TEXT NOT NULL DEFAULT 'Arial',
    "nameFontFamily" TEXT NOT NULL DEFAULT 'Arial',
    "nameFontColor" TEXT NOT NULL DEFAULT '#000000',
    "nameFontSize" TEXT NOT NULL DEFAULT '14',
    "emailFontFamily" TEXT NOT NULL DEFAULT 'Arial',
    "emailFontColor" TEXT NOT NULL DEFAULT '#000000',
    "emailFontSize" TEXT NOT NULL DEFAULT '14',
    "submitBgColor" TEXT NOT NULL DEFAULT '#000000',
    "submitFontSize" TEXT NOT NULL DEFAULT '16',
    "submitFontFamily" TEXT NOT NULL DEFAULT 'Arial',
    "submitFontColor" TEXT NOT NULL DEFAULT '#ffffff',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "AppSettings_shop_key" ON "AppSettings"("shop");
