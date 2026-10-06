
-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'customer',
    is_verified INTEGER DEFAULT 0,
    verification_token TEXT,
    reset_token TEXT,
    reset_token_expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    image_url TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. PRODUCTS
CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    short_description TEXT,
    description TEXT,
    base_price REAL NOT NULL,
    image_url TEXT,
    rating REAL DEFAULT 5.0,
    review_count INTEGER DEFAULT 0,
    availability TEXT DEFAULT 'AVAILABLE',
    preparation_time TEXT,
    delivery_time TEXT,
    flavor TEXT,
    sizes TEXT,
    weight TEXT,
    servings TEXT,
    ingredients TEXT,
    allergens TEXT,
    tags TEXT,
    is_customizable INTEGER DEFAULT 1,
    is_active INTEGER DEFAULT 1,
    status TEXT DEFAULT 'active',
    lead_time_hours INTEGER DEFAULT 4,
    storage_instructions TEXT,
    serving_instructions TEXT,
    dietary_tags TEXT,
    badges TEXT,
    is_featured INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3A. PRODUCT VARIANTS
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

-- 3B. PRODUCT OPTION GROUPS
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

-- 3C. PRODUCT OPTION VALUES
CREATE TABLE IF NOT EXISTS product_option_values (
    id TEXT PRIMARY KEY,
    group_id TEXT NOT NULL REFERENCES product_option_groups(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    price_modifier INTEGER DEFAULT 0,
    is_available INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0
);

-- 4. ORDERS
CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    delivery_address_id TEXT,
    order_number TEXT UNIQUE NOT NULL,
    subtotal REAL NOT NULL,
    delivery_fee REAL NOT NULL,
    total_amount REAL NOT NULL,
    order_status TEXT DEFAULT 'pending',
    payment_method TEXT NOT NULL,
    payment_status TEXT DEFAULT 'unpaid',
    delivery_date TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 5. ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
    id TEXT PRIMARY KEY,
    order_id TEXT REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price REAL NOT NULL,
    product_name TEXT,
    variant_label TEXT,
    variant_price REAL,
    selected_options TEXT,
    cake_message TEXT,
    line_total REAL
);

-- 5A. STORE SETTINGS
CREATE TABLE IF NOT EXISTS store_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 5B. DELIVERY ZONES
CREATE TABLE IF NOT EXISTS delivery_zones (
    id TEXT PRIMARY KEY,
    from_km REAL NOT NULL,
    to_km REAL NOT NULL,
    fee INTEGER NOT NULL,
    sort_order INTEGER DEFAULT 0
);


-- 6. CUSTOM CAKE REQUESTS
CREATE TABLE IF NOT EXISTS custom_cake_requests (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    event_date TEXT NOT NULL,
    theme_description TEXT NOT NULL,
    reference_image_url TEXT,
    status TEXT DEFAULT 'new',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
