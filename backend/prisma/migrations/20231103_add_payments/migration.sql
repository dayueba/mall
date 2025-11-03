ALTER TABLE "PaymentTransaction"
  ALTER COLUMN "expires_at" DROP DEFAULT;

CREATE INDEX IF NOT EXISTS "PaymentTransaction_order_channel_idx"
  ON "PaymentTransaction"("order_id", "channel");

