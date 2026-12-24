-- AlterTable
ALTER TABLE "tenants" ADD COLUMN "seo_title" TEXT NOT NULL DEFAULT '',
ADD COLUMN "seo_description" TEXT NOT NULL DEFAULT '',
ADD COLUMN "share_image" TEXT;

-- AlterTable
ALTER TABLE "products" ADD COLUMN "seo_title" TEXT NOT NULL DEFAULT '',
ADD COLUMN "seo_description" TEXT NOT NULL DEFAULT '';
