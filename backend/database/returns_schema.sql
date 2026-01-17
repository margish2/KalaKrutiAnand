/**
 * Returns Database Schema
 * SQLite schema for return requests and refunds
 */

-- Returns table
CREATE TABLE IF NOT EXISTS returns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rma_number VARCHAR(50) UNIQUE NOT NULL,
  order_id VARCHAR(50) NOT NULL,
  user_id VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  reason VARCHAR(50) NOT NULL,
  comments TEXT,
  refund_method VARCHAR(30) DEFAULT 'original_payment',
  refund_amount DECIMAL(10, 2) NOT NULL,
  refund_status VARCHAR(20) DEFAULT 'pending',
  refund_transaction_id VARCHAR(100),
  tracking_number VARCHAR(50),
  admin_notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  approved_at DATETIME,
  refunded_at DATETIME,
  
  CONSTRAINT chk_status CHECK (status IN ('pending', 'approved', 'rejected', 'shipped', 'received', 'refunded', 'cancelled')),
  CONSTRAINT chk_reason CHECK (reason IN ('defective', 'wrong_item', 'not_as_described', 'damaged', 'size_issue', 'changed_mind', 'quality_issue', 'late_delivery', 'other')),
  CONSTRAINT chk_refund_status CHECK (refund_status IN ('pending', 'processing', 'completed', 'failed'))
);

-- Return items table (items being returned)
CREATE TABLE IF NOT EXISTS return_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  return_id INTEGER NOT NULL,
  product_id VARCHAR(50) NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  size VARCHAR(20),
  color VARCHAR(50),
  
  FOREIGN KEY (return_id) REFERENCES returns(id) ON DELETE CASCADE
);

-- Return timeline table (status history)
CREATE TABLE IF NOT EXISTS return_timeline (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  return_id INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL,
  message TEXT NOT NULL,
  created_by VARCHAR(20) NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (return_id) REFERENCES returns(id) ON DELETE CASCADE
);

-- Return photos table (evidence of damage, wrong items, etc.)
CREATE TABLE IF NOT EXISTS return_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  return_id INTEGER NOT NULL,
  photo_url VARCHAR(500) NOT NULL,
  caption VARCHAR(255),
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (return_id) REFERENCES returns(id) ON DELETE CASCADE
);

-- Bank details table (for refunds to different account)
CREATE TABLE IF NOT EXISTS return_bank_details (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  return_id INTEGER NOT NULL,
  account_holder_name VARCHAR(255) NOT NULL,
  account_number VARCHAR(50) NOT NULL,
  ifsc_code VARCHAR(20),
  bank_name VARCHAR(255),
  branch VARCHAR(255),
  
  FOREIGN KEY (return_id) REFERENCES returns(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_returns_order_id ON returns(order_id);
CREATE INDEX IF NOT EXISTS idx_returns_user_id ON returns(user_id);
CREATE INDEX IF NOT EXISTS idx_returns_status ON returns(status);
CREATE INDEX IF NOT EXISTS idx_returns_created_at ON returns(created_at);
CREATE INDEX IF NOT EXISTS idx_return_items_return_id ON return_items(return_id);
CREATE INDEX IF NOT EXISTS idx_return_timeline_return_id ON return_timeline(return_id);

-- Sample data for testing
INSERT INTO returns (rma_number, order_id, user_id, status, reason, comments, refund_amount, refund_status) VALUES
('RMA-2025-001', 'ORD-123456', 'USER-001', 'pending', 'defective', 'The saree has a tear in the fabric', 2500.00, 'pending'),
('RMA-2025-002', 'ORD-123457', 'USER-002', 'approved', 'wrong_item', 'Received different color than ordered', 1800.00, 'pending'),
('RMA-2025-003', 'ORD-123458', 'USER-003', 'refunded', 'not_as_described', 'Quality not as shown in photos', 3200.00, 'completed');

INSERT INTO return_items (return_id, product_id, product_name, quantity, price, size, color) VALUES
(1, 'PROD-001', 'Banarasi Silk Saree', 1, 2500.00, 'Free Size', 'Red'),
(2, 'PROD-002', 'Cotton Salwar Kameez', 1, 1800.00, 'M', 'Blue'),
(3, 'PROD-003', 'Embroidered Lehenga', 1, 3200.00, 'L', 'Green');

INSERT INTO return_timeline (return_id, status, message, created_by) VALUES
(1, 'pending', 'Return request submitted', 'customer'),
(2, 'pending', 'Return request submitted', 'customer'),
(2, 'approved', 'Return approved by admin', 'admin'),
(3, 'pending', 'Return request submitted', 'customer'),
(3, 'approved', 'Return approved by admin', 'admin'),
(3, 'received', 'Item received at warehouse', 'admin'),
(3, 'refunded', 'Refund of 3200.00 processed', 'admin');
