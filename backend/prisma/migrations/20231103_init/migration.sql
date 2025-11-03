-- Prisma migration placeholder: 初始化核心表结构

CREATE TYPE membershiptier AS ENUM ('STANDARD', 'SILVER', 'GOLD', 'PLATINUM');
CREATE TYPE orderstatus AS ENUM ('pending_payment', 'paid', 'cancelled', 'refunded');
CREATE TYPE paymentchannel AS ENUM ('alipay', 'wechat');
CREATE TYPE paymentstatus AS ENUM ('initiated', 'success', 'failed', 'timeout');

CREATE TABLE IF NOT EXISTS "User" (
    "user_id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "phone_number" TEXT NOT NULL UNIQUE,
    "password_hash" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "membership_tier" membershiptier NOT NULL DEFAULT 'STANDARD',
    "last_login_at" TIMESTAMP WITH TIME ZONE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "Product" (
    "product_id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "category_id" TEXT NOT NULL,
    "description" TEXT,
    "price_cents" INTEGER NOT NULL,
    "specifications" JSONB NOT NULL DEFAULT '{}'::jsonb,
    "media" JSONB NOT NULL DEFAULT '[]'::jsonb,
    "status" TEXT NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "Inventory" (
    "inventory_id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "product_id" UUID NOT NULL REFERENCES "Product"("product_id") ON DELETE CASCADE,
    "sku_code" TEXT NOT NULL,
    "available_qty" INTEGER NOT NULL,
    "reserved_qty" INTEGER NOT NULL,
    "warehouse_id" TEXT NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE("product_id", "sku_code")
);

CREATE INDEX IF NOT EXISTS "Inventory_product_id_idx" ON "Inventory"("product_id");

CREATE TABLE IF NOT EXISTS "Cart" (
    "cart_id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL UNIQUE REFERENCES "User"("user_id") ON DELETE CASCADE,
    "subtotal_cents" INTEGER NOT NULL DEFAULT 0,
    "version" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "CartItem" (
    "item_id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "cart_id" UUID NOT NULL REFERENCES "Cart"("cart_id") ON DELETE CASCADE,
    "product_id" UUID NOT NULL,
    "sku_code" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "price_snapshot_cents" INTEGER NOT NULL,
    "added_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE("cart_id", "sku_code")
);

CREATE INDEX IF NOT EXISTS "CartItem_cart_id_idx" ON "CartItem"("cart_id");

CREATE TABLE IF NOT EXISTS "Order" (
    "order_id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "order_number" TEXT NOT NULL UNIQUE,
    "user_id" UUID NOT NULL REFERENCES "User"("user_id") ON DELETE CASCADE,
    "total_amount_cents" INTEGER NOT NULL,
    "items" JSONB NOT NULL DEFAULT '[]'::jsonb,
    "shipping_address" JSONB NOT NULL,
    "invoice_info" JSONB NOT NULL,
    "status" orderstatus NOT NULL DEFAULT 'pending_payment',
    "placed_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "paid_at" TIMESTAMP WITH TIME ZONE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "Order_user_id_idx" ON "Order"("user_id");

CREATE TABLE IF NOT EXISTS "InventoryReservation" (
    "reservation_id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "order_id" UUID NOT NULL REFERENCES "Order"("order_id") ON DELETE CASCADE,
    "inventory_id" UUID NOT NULL REFERENCES "Inventory"("inventory_id") ON DELETE CASCADE,
    "quantity" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'reserved',
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "InventoryReservation_order_id_idx" ON "InventoryReservation"("order_id");
CREATE INDEX IF NOT EXISTS "InventoryReservation_inventory_id_idx" ON "InventoryReservation"("inventory_id");

CREATE TABLE IF NOT EXISTS "PaymentTransaction" (
    "payment_id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "order_id" UUID NOT NULL REFERENCES "Order"("order_id") ON DELETE CASCADE,
    "channel" paymentchannel NOT NULL,
    "amount_cents" INTEGER NOT NULL,
    "provider_trade_no" TEXT,
    "status" paymentstatus NOT NULL DEFAULT 'initiated',
    "callback_payload" JSONB,
    "expires_at" TIMESTAMP WITH TIME ZONE,
    "idempotency_key" TEXT NOT NULL UNIQUE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "PaymentTransaction_order_id_idx" ON "PaymentTransaction"("order_id");

-- 回滚脚本注记：删除表顺序需要反向执行。

