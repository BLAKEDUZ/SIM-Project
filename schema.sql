-- ============================================================================
-- UMKM Rendang Daging 3 Tungku — Relational Schema (SQLite / Cloudflare D1)
-- Arsitektur Terintegrasi: CRM + SCM + ERP + Payment Gateway + Kanal Shopee
-- ============================================================================

PRAGMA foreign_keys = ON;

-- ----------------------------------------------------------------------------
-- 1. MODUL CRM: Pelanggan, Lokasi Shareloc Tersimpan, Pesanan & Pesan Kontak
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,               -- Format standar: 628xxxxxxxxxx
  shopee_username TEXT,                     -- Opsional: username pembeli di Shopee
  address TEXT NOT NULL,
  district TEXT,
  maps_url TEXT,                            -- Link shareloc Google Maps (disimpan 1x)
  latitude REAL,
  longitude REAL,
  notes TEXT,
  total_orders INTEGER NOT NULL DEFAULT 0,
  completed_orders INTEGER NOT NULL DEFAULT 0,
  total_spent INTEGER NOT NULL DEFAULT 0,   -- Rupiah (integer)
  last_order_code TEXT,
  last_order_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_code TEXT NOT NULL UNIQUE,          -- Contoh: R3T-20261213-001
  customer_id TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('web', 'whatsapp', 'shopee', 'direct')),
  shopee_order_id TEXT UNIQUE,              -- ID Pesanan Shopee (wajib jika channel = 'shopee')
  shopee_username TEXT,
  payment_method TEXT NOT NULL CHECK (
    payment_method IN (
      'qris',
      'va_bca',
      'va_bri',
      'va_mandiri',
      'ewallet_ovo',
      'ewallet_dana',
      'shopee_pay',
      'transfer_manual',
      'cod'
    )
  ),
  payment_gateway_provider TEXT,            -- Contoh: 'Midtrans-QRIS', 'Xendit-VA', 'ShopeePay-Escrow', 'Manual'
  payment_gateway_ref TEXT,                 -- Kode referensi invoice payment gateway
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    payment_status IN ('pending', 'paid', 'expired', 'failed', 'refunded')
  ),
  order_status TEXT NOT NULL DEFAULT 'new' CHECK (
    order_status IN ('new', 'confirmed', 'cooking', 'packed', 'in_transit', 'delivered', 'cancelled')
  ),
  fulfillment_type TEXT NOT NULL DEFAULT 'delivery' CHECK (
    fulfillment_type IN ('delivery', 'pickup', 'shopee_courier')
  ),
  delivery_address TEXT NOT NULL,
  maps_url TEXT,                            -- Disalin dari customer.maps_url / diisi saat order
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  shipping_cost INTEGER NOT NULL DEFAULT 0 CHECK (shipping_cost >= 0),
  gateway_fee INTEGER NOT NULL DEFAULT 0 CHECK (gateway_fee >= 0),
  discount_amount INTEGER NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  total_amount INTEGER NOT NULL CHECK (total_amount >= 0),
  estimated_hpp INTEGER NOT NULL DEFAULT 0 CHECK (estimated_hpp >= 0),
  cooking_slot TEXT,                        -- Contoh: 'Batch Pagi 07:00 WIB'
  notes TEXT,
  paid_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  sku TEXT NOT NULL,
  product_name TEXT NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0),
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
  unit_hpp INTEGER NOT NULL DEFAULT 0 CHECK (unit_hpp >= 0),
  line_total INTEGER NOT NULL CHECK (line_total >= 0),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS order_status_logs (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  status TEXT NOT NULL,
  actor TEXT NOT NULL DEFAULT 'system',
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  sender_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'replied', 'archived')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ----------------------------------------------------------------------------
-- 2. MODUL SCM: Produk Jadi, Bahan Baku, Resep (BOM), Pemasok, PO, Produksi & Kurir
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,                 -- Contoh: R3T-DGG-250
  name TEXT NOT NULL,
  category TEXT NOT NULL,                   -- Contoh: 'Makanan Siap Saji', 'Paket Hampers'
  weight_grams INTEGER NOT NULL CHECK (weight_grams > 0),
  selling_price INTEGER NOT NULL CHECK (selling_price >= 0),
  shopee_price INTEGER NOT NULL CHECK (shopee_price >= 0),
  standard_hpp INTEGER NOT NULL DEFAULT 0 CHECK (standard_hpp >= 0),
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  min_stock INTEGER NOT NULL DEFAULT 5 CHECK (min_stock >= 0),
  shopee_item_id TEXT,
  image_path TEXT,
  description TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT,
  lead_time_days INTEGER NOT NULL DEFAULT 1,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS raw_materials (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,                -- Contoh: RM-DAGING-SAPI
  name TEXT NOT NULL,
  category TEXT NOT NULL,                   -- 'protein', 'santan_kelapa', 'bumbu_rempah', 'kemasan'
  unit TEXT NOT NULL,                       -- 'kg', 'liter', 'butir', 'pcs', 'gram'
  current_stock REAL NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
  min_stock REAL NOT NULL DEFAULT 0 CHECK (min_stock >= 0),
  reorder_qty REAL NOT NULL DEFAULT 0 CHECK (reorder_qty >= 0),
  avg_unit_cost INTEGER NOT NULL DEFAULT 0 CHECK (avg_unit_cost >= 0),
  preferred_supplier_id TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (preferred_supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS product_recipes (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  raw_material_id TEXT NOT NULL,
  qty_per_unit REAL NOT NULL CHECK (qty_per_unit > 0),
  UNIQUE (product_id, raw_material_id),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (raw_material_id) REFERENCES raw_materials(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS purchase_orders (
  id TEXT PRIMARY KEY,
  po_code TEXT NOT NULL UNIQUE,             -- Contoh: PO-3T-20261213-01
  supplier_id TEXT NOT NULL,
  receipt_no TEXT,                          -- Nomor nota belanja pasar/pemasok
  total_cost INTEGER NOT NULL CHECK (total_cost >= 0),
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('draft', 'ordered', 'received', 'cancelled')),
  purchased_at TEXT NOT NULL DEFAULT (datetime('now')),
  notes TEXT,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS purchase_order_items (
  id TEXT PRIMARY KEY,
  po_id TEXT NOT NULL,
  raw_material_id TEXT NOT NULL,
  qty REAL NOT NULL CHECK (qty > 0),
  unit_cost INTEGER NOT NULL CHECK (unit_cost >= 0),
  line_total INTEGER NOT NULL CHECK (line_total >= 0),
  FOREIGN KEY (po_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (raw_material_id) REFERENCES raw_materials(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS production_batches (
  id TEXT PRIMARY KEY,
  batch_code TEXT NOT NULL UNIQUE,          -- Contoh: BATCH-3T-20261213-01
  product_id TEXT NOT NULL,
  planned_qty INTEGER NOT NULL CHECK (planned_qty > 0),
  produced_qty INTEGER NOT NULL DEFAULT 0 CHECK (produced_qty >= 0),
  tungku_number INTEGER NOT NULL DEFAULT 1 CHECK (tungku_number IN (1, 2, 3)),
  cook_date TEXT NOT NULL,
  cook_slot TEXT NOT NULL,                  -- 'Pagi (06:00-14:00)', 'Siang (10:00-18:00)'
  material_cost INTEGER NOT NULL DEFAULT 0,
  overhead_cost INTEGER NOT NULL DEFAULT 0, -- Kayu/gas elpiji, listrik, tenaga masak
  total_batch_hpp INTEGER NOT NULL DEFAULT 0,
  unit_hpp INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('scheduled', 'cooking', 'completed', 'cancelled')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS deliveries (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE,
  courier_name TEXT,
  courier_phone TEXT,
  recipient_name TEXT NOT NULL,
  recipient_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  maps_url TEXT,
  status TEXT NOT NULL DEFAULT 'waiting_pickup' CHECK (
    status IN ('waiting_pickup', 'in_transit', 'delivered', 'cancelled')
  ),
  dispatched_at TEXT,
  delivered_at TEXT,
  delivery_note TEXT,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 3. MODUL ERP: Buku Kas Otomatis, Laba Rugi, HPP & Log Payment Gateway
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS payment_gateway_transactions (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  gateway_ref TEXT NOT NULL UNIQUE,         -- Contoh: PG-R3T-9918273
  provider TEXT NOT NULL,                   -- 'Midtrans-QRIS', 'Xendit-VA', 'ShopeePay-Escrow'
  channel TEXT NOT NULL,                    -- 'qris', 'va_bca', 'va_bri', 'ewallet_ovo', 'shopee_pay'
  gross_amount INTEGER NOT NULL CHECK (gross_amount >= 0),
  fee_amount INTEGER NOT NULL DEFAULT 0 CHECK (fee_amount >= 0),
  net_amount INTEGER NOT NULL CHECK (net_amount >= 0),
  va_or_qris_code TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'expired', 'refunded')),
  expires_at TEXT NOT NULL,
  paid_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS financial_transactions (
  id TEXT PRIMARY KEY,
  tx_code TEXT NOT NULL UNIQUE,             -- Contoh: FIN-20261213-001
  tx_type TEXT NOT NULL CHECK (tx_type IN ('income', 'expense')),
  category TEXT NOT NULL,                   -- 'sales_order', 'shopee_settlement', 'raw_material_purchase', 'production_overhead', 'gateway_fee', 'refund', 'operational'
  reference_type TEXT,                      -- 'order', 'purchase_order', 'production_batch', 'manual'
  reference_id TEXT,
  payment_method TEXT NOT NULL,
  gross_amount INTEGER NOT NULL CHECK (gross_amount >= 0),
  fee_amount INTEGER NOT NULL DEFAULT 0 CHECK (fee_amount >= 0),
  net_amount INTEGER NOT NULL CHECK (net_amount >= 0),
  description TEXT NOT NULL,
  recorded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Indeks untuk query cepat dashboard, tracking, dan analitik SaaS multi-kanal
CREATE INDEX IF NOT EXISTS idx_orders_code ON orders(order_code);
CREATE INDEX IF NOT EXISTS idx_orders_shopee_id ON orders(shopee_order_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
CREATE INDEX IF NOT EXISTS idx_fin_tx_type_date ON financial_transactions(tx_type, recorded_at);
CREATE INDEX IF NOT EXISTS idx_pg_ref ON payment_gateway_transactions(gateway_ref);

-- ----------------------------------------------------------------------------
-- 4. VIEWS SINKRONISASI LINTAS MODUL (CRM + SCM + ERP)
-- ----------------------------------------------------------------------------

CREATE VIEW IF NOT EXISTS v_crm_customer_summary AS
SELECT
  c.id,
  c.name,
  c.phone,
  c.shopee_username,
  c.maps_url,
  COUNT(CASE WHEN o.order_status != 'cancelled' THEN 1 END) AS active_orders,
  COUNT(CASE WHEN o.order_status = 'delivered' THEN 1 END) AS completed_orders,
  COALESCE(SUM(CASE WHEN o.payment_status = 'paid' AND o.order_status != 'cancelled' THEN o.total_amount ELSE 0 END), 0) AS total_spent,
  MAX(o.created_at) AS last_order_at
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id;

CREATE VIEW IF NOT EXISTS v_scm_stock_alerts AS
SELECT
  'raw_material' AS stock_type,
  id,
  code AS item_code,
  name,
  current_stock AS qty,
  min_stock,
  unit
FROM raw_materials
WHERE current_stock <= min_stock
UNION ALL
SELECT
  'finished_product' AS stock_type,
  id,
  sku AS item_code,
  name,
  CAST(stock_qty AS REAL) AS qty,
  CAST(min_stock AS REAL) AS min_stock,
  'pouch' AS unit
FROM products
WHERE stock_qty <= min_stock;

CREATE VIEW IF NOT EXISTS v_erp_financial_summary AS
SELECT
  COALESCE(SUM(CASE WHEN tx_type = 'income' THEN gross_amount ELSE 0 END), 0) AS gross_income,
  COALESCE(SUM(CASE WHEN tx_type = 'income' THEN fee_amount ELSE 0 END), 0) AS gateway_fees,
  COALESCE(SUM(CASE WHEN tx_type = 'income' THEN net_amount ELSE 0 END), 0) AS net_cash_in,
  COALESCE(SUM(CASE WHEN tx_type = 'expense' THEN net_amount ELSE 0 END), 0) AS total_expense,
  COALESCE(SUM(CASE WHEN tx_type = 'expense' AND category = 'refund' THEN net_amount ELSE 0 END), 0) AS refund_total,
  COALESCE(SUM(CASE WHEN tx_type = 'income' THEN net_amount ELSE -net_amount END), 0) AS net_cash_balance
FROM financial_transactions;
