ALTER TABLE "Order"
  ADD COLUMN IF NOT EXISTS "expires_at" TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS "Order_expires_at_idx" ON "Order"("expires_at");

