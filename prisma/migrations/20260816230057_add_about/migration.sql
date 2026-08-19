-- CreateTable
CREATE TABLE "About" (
    "id" SERIAL NOT NULL,
    "eyebrow" TEXT NOT NULL DEFAULT 'About Me',
    "heading" TEXT NOT NULL DEFAULT 'From communication to',
    "subheading" TEXT NOT NULL DEFAULT 'building digital products.',
    "paragraph1" TEXT,
    "paragraph2" TEXT,
    "paragraph3" TEXT,
    "stat1Value" TEXT,
    "stat1Label" TEXT,
    "stat2Value" TEXT,
    "stat2Label" TEXT,
    "stat3Value" TEXT,
    "stat3Label" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "About_pkey" PRIMARY KEY ("id")
);
