-- New products are always in stock unless stock tracking is turned on.
ALTER TABLE "products" ALTER COLUMN "track_stock" SET DEFAULT false;
