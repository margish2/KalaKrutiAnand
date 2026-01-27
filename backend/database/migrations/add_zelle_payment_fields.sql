-- Migration to add Zelle payment fields to orders table
-- Run this SQL script to update your PostgreSQL database

-- Add Zelle payment columns to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS payment_screenshot_url VARCHAR(500),
ADD COLUMN IF NOT EXISTS zelle_transaction_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS payment_verified_by VARCHAR(255),
ADD COLUMN IF NOT EXISTS payment_verified_at TIMESTAMP;

-- Expand payment_status enum to include new statuses
-- PostgreSQL requires a multi-step process to alter enum types
DO $$ 
BEGIN
  -- Add new enum values if they don't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'screenshot_submitted' 
    AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enum_orders_payment_status')
  ) THEN
    ALTER TYPE enum_orders_payment_status ADD VALUE 'screenshot_submitted';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'payment_verified' 
    AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enum_orders_payment_status')
  ) THEN
    ALTER TYPE enum_orders_payment_status ADD VALUE 'payment_verified';
  END IF;
END $$;

-- Create index on zelle_transaction_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_orders_zelle_transaction_id ON orders(zelle_transaction_id);

-- Create index on payment_status for filtering
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);

-- Add comment to document the migration
COMMENT ON COLUMN orders.payment_screenshot_url IS 'URL to payment screenshot uploaded by customer';
COMMENT ON COLUMN orders.zelle_transaction_id IS 'Zelle transaction ID entered by admin during verification';
COMMENT ON COLUMN orders.payment_verified_by IS 'Admin user ID who verified the payment';
COMMENT ON COLUMN orders.payment_verified_at IS 'Timestamp when payment was verified';
