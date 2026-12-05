DROP TABLE IF EXISTS products;

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    platform TEXT NOT NULL,
    price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
    cover_color TEXT NOT NULL
);

INSERT INTO products (name, platform, price_cents, cover_color) VALUES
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
    ('Lumen Quest', 'Nintendo', 1899, '#a16207');
('Lumen Quest', 'Nintendo', 1899, '#a16207');

CREATE TABLE IF NOT EXISTS sellers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);
CREATE TABLE IF NOT EXISTS offers (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES products(id),
    seller_id INTEGER REFERENCES sellers(id),
    price_cents INTEGER NOT NULL
);
INSERT INTO offers (product_id, seller_id, price_cents)
SELECT p.id, s.id, 1799
FROM products p, sellers s
WHERE p.name = 'Neon Racer' AND s.name = 'GameWorld';

INSERT INTO offers (product_id, seller_id, price_cents)
SELECT p.id, s.id, 1649
FROM products p, sellers s
WHERE p.name = 'Neon Racer' AND s.name = 'KeyStore';
INSERT INTO sellers (name) VALUES
('GameWorld'),
('KeyStore'),
('DigitalHub');
