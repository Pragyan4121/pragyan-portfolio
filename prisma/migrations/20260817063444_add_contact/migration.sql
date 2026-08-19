-- CreateTable
CREATE TABLE "Contact" (
    "id" SERIAL NOT NULL,
    "eyebrow" TEXT NOT NULL DEFAULT 'Contact',
    "heading" TEXT NOT NULL DEFAULT 'Let''s build something meaningful.',
    "description" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "location" TEXT,
    "availabilityText" TEXT,
    "ctaText" TEXT NOT NULL DEFAULT 'Send me an email',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contact_pkey" PRIMARY KEY ("id")
);
