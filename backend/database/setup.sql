-- Safe to run more than once.
-- Creates missing tables and seed rows. It does not delete existing games, sellers, or orders.

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    platform TEXT NOT NULL,
    price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
    cover_color TEXT NOT NULL
);

ALTER TABLE products ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS units_sold INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS products_name_platform_unique ON products (name, platform);

INSERT INTO products (name, platform, price_cents, cover_color)
SELECT seed.name, seed.platform, seed.price_cents, seed.cover_color
FROM (
    VALUES
        ('Neon Racer', 'PC', 1999, '#1d4ed8'),
        ('Frostline', 'PlayStation', 3499, '#0284c7'),
        ('Sky Harbor', 'Xbox', 2499, '#15803d'),
        ('Castle Moon', 'Nintendo', 4999, '#6d28d9'),
        ('Drift Protocol', 'PC', 999, '#c2410c'),
        ('Ocean Static', 'PlayStation', 1499, '#0f766e'),
        ('Iron Vale', 'Xbox', 3999, '#b45309'),
        ('Paper Orbit', 'Nintendo', 2999, '#be185d'),
        ('Thunderpeak', 'PC', 4499, '#334155'),
        ('Glass City', 'PC', 1299, '#4f46e5'),
        ('Red Canyon', 'PlayStation', 2799, '#b91c1c'),
        ('Lumen Quest', 'Nintendo', 1899, '#a16207')
) AS seed(name, platform, price_cents, cover_color)
WHERE NOT EXISTS (
    SELECT 1 FROM products existing
    WHERE existing.name = seed.name AND existing.platform = seed.platform
);

UPDATE products
SET is_featured = true
WHERE is_featured = false
  AND (name, platform) IN (
      ('Neon Racer', 'PC'),
      ('Frostline', 'PlayStation'),
      ('Castle Moon', 'Nintendo'),
      ('Glass City', 'PC')
  );

UPDATE products AS games
SET units_sold = seed.units_sold
FROM (
    VALUES
        ('Neon Racer', 'PC', 42),
        ('Frostline', 'PlayStation', 31),
        ('Thunderpeak', 'PC', 27),
        ('Castle Moon', 'Nintendo', 18),
        ('Drift Protocol', 'PC', 15)
) AS seed(name, platform, units_sold)
WHERE games.name = seed.name
  AND games.platform = seed.platform
  AND games.units_sold = 0;

CREATE TABLE IF NOT EXISTS sellers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS sellers_name_unique ON sellers (name);

INSERT INTO sellers (name)
SELECT seed.name
FROM (VALUES ('GameWorld'), ('KeyStore'), ('DigitalHub')) AS seed(name)
WHERE NOT EXISTS (
    SELECT 1 FROM sellers existing WHERE existing.name = seed.name
);

CREATE TABLE IF NOT EXISTS offers (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES products (id),
    seller_id INTEGER REFERENCES sellers (id),
    price_cents INTEGER NOT NULL CHECK (price_cents >= 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS offers_product_seller_unique ON offers (product_id, seller_id);

-- One cheaper offer and one regular offer per game.
-- Neon Racer already has its own two prices, so those rows are left unchanged.
INSERT INTO offers (product_id, seller_id, price_cents)
SELECT products.id, sellers.id,
    CASE sellers.name
        WHEN 'KeyStore' THEN GREATEST(products.price_cents - 350, 499)
        ELSE GREATEST(products.price_cents - 150, 599)
    END
FROM products
JOIN sellers ON sellers.name IN ('KeyStore', 'GameWorld')
WHERE NOT EXISTS (
    SELECT 1 FROM offers existing
    WHERE existing.product_id = products.id AND existing.seller_id = sellers.id
);

INSERT INTO offers (product_id, seller_id, price_cents)
SELECT products.id, sellers.id, products.price_cents
FROM products
JOIN sellers ON sellers.name = 'DigitalHub'
WHERE products.name = 'Castle Moon'
  AND NOT EXISTS (
      SELECT 1 FROM offers existing
      WHERE existing.product_id = products.id AND existing.seller_id = sellers.id
  );

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id),
    total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders (id),
    product_id INTEGER NOT NULL REFERENCES products (id),
    product_name TEXT NOT NULL,
    seller_name TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0 AND quantity <= 10),
    price_cents INTEGER NOT NULL CHECK (price_cents >= 0)
);

CREATE TABLE IF NOT EXISTS game_keys (
    id SERIAL PRIMARY KEY,
    order_item_id INTEGER NOT NULL REFERENCES order_items (id),
    key_code TEXT NOT NULL,
    simulated BOOLEAN NOT NULL DEFAULT true
);
