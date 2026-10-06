ALTER TABLE products ADD COLUMN status TEXT DEFAULT 'active';
ALTER TABLE products ADD COLUMN lead_time_hours INTEGER DEFAULT 4;
ALTER TABLE products ADD COLUMN storage_instructions TEXT;
ALTER TABLE products ADD COLUMN serving_instructions TEXT;
ALTER TABLE products ADD COLUMN dietary_tags TEXT;
ALTER TABLE products ADD COLUMN badges TEXT;
ALTER TABLE products ADD COLUMN is_featured INTEGER DEFAULT 0;

CREATE TABLE IF NOT EXISTS product_variants (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    price REAL NOT NULL,
    weight TEXT,
    servings TEXT,
    prep_time_hours INTEGER DEFAULT 4,
    availability TEXT DEFAULT 'AVAILABLE',
    sku TEXT,
    image_url TEXT,
    is_default INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_option_groups (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    input_type TEXT NOT NULL,
    is_required INTEGER DEFAULT 0,
    max_char INTEGER,
    max_selections INTEGER DEFAULT 1,
    allowed_variant_ids TEXT,
    sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS product_option_values (
    id TEXT PRIMARY KEY,
    group_id TEXT NOT NULL REFERENCES product_option_groups(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    price_modifier INTEGER DEFAULT 0,
    is_available INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0
);

ALTER TABLE order_items ADD COLUMN product_name TEXT;
ALTER TABLE order_items ADD COLUMN variant_label TEXT;
ALTER TABLE order_items ADD COLUMN variant_price REAL;
ALTER TABLE order_items ADD COLUMN selected_options TEXT;
ALTER TABLE order_items ADD COLUMN cake_message TEXT;
ALTER TABLE order_items ADD COLUMN line_total REAL;

CREATE TABLE IF NOT EXISTS store_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS delivery_zones (
    id TEXT PRIMARY KEY,
    from_km REAL NOT NULL,
    to_km REAL NOT NULL,
    fee INTEGER NOT NULL,
    sort_order INTEGER DEFAULT 0
);
