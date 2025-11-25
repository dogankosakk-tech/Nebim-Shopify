CREATE TABLE IF NOT EXISTS sync_state (
  id INT PRIMARY KEY AUTO_INCREMENT,
  key_name VARCHAR(64) UNIQUE,
  last_sync DATETIME NULL
);

CREATE TABLE IF NOT EXISTS product_mappings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nebim_barcode VARCHAR(64) NOT NULL,
  nebim_code VARCHAR(64) NOT NULL,
  shopify_product_id BIGINT NOT NULL,
  last_sync DATETIME NULL,
  UNIQUE KEY uniq_barcode (nebim_barcode)
);

CREATE TABLE IF NOT EXISTS sync_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  type VARCHAR(32),
  ref VARCHAR(128),
  level VARCHAR(16),
  message TEXT,
  created_at DATETIME
);

CREATE TABLE IF NOT EXISTS stock_cache (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nebim_barcode VARCHAR(64) NOT NULL,
  nebim_code VARCHAR(64) NOT NULL,
  qty INT NOT NULL DEFAULT 0,
  updated_at DATETIME,
  UNIQUE KEY uniq_stock_barcode (nebim_barcode)
);