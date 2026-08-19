-- AlterTable
ALTER TABLE "SocialLink" ADD COLUMN     "label" TEXT;

-- CreateIndex
CREATE INDEX "SocialLink_sortOrder_idx" ON "SocialLink"("sortOrder");
