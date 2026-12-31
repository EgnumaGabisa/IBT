-- ============================================================
-- ADDIS EATS DATABASE SCHEMA, SAMPLE DATA & VERIFICATION
-- Database: addis_eats_student

-- 1. CREATE TABLES (Parent tables first)
CREATE TABLE customers (
    customer_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name   TEXT NOT NULL,
    phone       TEXT UNIQUE NOT NULL,
    area        TEXT NOT NULL
);

CREATE TABLE restaurants (
    restaurant_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          TEXT NOT NULL,
    area          TEXT NOT NULL
);

CREATE TABLE menu_items (
    menu_item_id  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    restaurant_id BIGINT NOT NULL REFERENCES restaurants(restaurant_id),
    item_name     TEXT NOT NULL,
    price_santim  INTEGER NOT NULL CHECK (price_santim > 0),
    is_available  BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE orders (
    order_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id   BIGINT NOT NULL REFERENCES customers(customer_id),
    restaurant_id BIGINT NOT NULL REFERENCES restaurants(restaurant_id),
    order_status  TEXT NOT NULL DEFAULT 'placed',
    placed_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
    order_item_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id          BIGINT NOT NULL REFERENCES orders(order_id),
    menu_item_id      BIGINT NOT NULL REFERENCES menu_items(menu_item_id),
    quantity          INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_santim INTEGER NOT NULL CHECK (unit_price_santim > 0)
);

CREATE TABLE payments (
    payment_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id       BIGINT NOT NULL UNIQUE REFERENCES orders(order_id),
    amount_santim  INTEGER NOT NULL CHECK (amount_santim > 0),
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'pending'
);

-- 2. INSERT SAMPLE DATA (Part 5 + Part 7 Student Tasks)
INSERT INTO customers (full_name, phone, area) VALUES
    ('Abebe Kebede', '0911000001', 'Bole'),
    ('Hana Tadesse', '0911000002', 'Yeka'),
    ('Dawit Bekele', '0911000003', 'Lideta');

INSERT INTO restaurants (name, area) VALUES
    ('Habesha Kitchen', 'Bole'),
    ('Pasta Corner', 'Yeka'),
    ('Kaffa Bistro', 'Lideta'),
    ('Empty Bistro', 'Piassa'); -- no menu items yet (for LEFT JOIN test)

INSERT INTO menu_items (restaurant_id, item_name, price_santim) VALUES
    (1, 'Doro Wat', 25000),
    (1, 'Shiro', 12000),
    (2, 'Pasta', 18000),
    (3, 'Kitfo Special', 32000);

INSERT INTO orders (customer_id, restaurant_id, order_status) VALUES
    (1, 1, 'placed'),
    (2, 2, 'preparing'),
    (3, 1, 'placed');

INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price_santim) VALUES
    (1, 1, 1, 25000),
    (1, 2, 2, 12000),
    (2, 3, 1, 18000),
    (3, 1, 1, 25000),
    (3, 2, 1, 12000);

INSERT INTO payments (order_id, amount_santim, payment_method, payment_status) VALUES
    (1, 49000, 'TeleBirr', 'paid');

-- 3. CONFIRM ALL SIX TABLES EXIST
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- 4. FOUR-TABLE JOIN WITH LINE TOTAL (Part 6 & Part 7 Task 4)
SELECT
    o.order_id,
    c.full_name AS customer,
    r.name      AS restaurant,
    m.item_name AS dish,
    oi.quantity,
    (oi.quantity * oi.unit_price_santim) AS line_total_santim
FROM orders o
JOIN customers c    ON c.customer_id   = o.customer_id
JOIN restaurants r  ON r.restaurant_id = o.restaurant_id
JOIN order_items oi ON oi.order_id     = o.order_id
JOIN menu_items m   ON m.menu_item_id  = oi.menu_item_id
ORDER BY o.order_id, oi.order_item_id;

-- 5. LEFT JOIN: ALL RESTAURANTS & MENU ITEMS (Part 7 Task 5)
SELECT
    r.restaurant_id,
    r.name AS restaurant,
    m.menu_item_id,
    m.item_name,
    m.price_santim
FROM restaurants r
LEFT JOIN menu_items m ON m.restaurant_id = r.restaurant_id
ORDER BY r.restaurant_id, m.menu_item_id;

-- 6. INDEX ON FOREIGN KEY & EXPLAIN (Part 6 & Part 7 Task 6)
CREATE INDEX orders_customer_id_idx ON orders(customer_id);
EXPLAIN SELECT * FROM orders WHERE customer_id = 1;

-- 7. TRANSACTION & ROLLBACK TEST (Part 6 & Part 7 Task 7)
BEGIN;
INSERT INTO orders (customer_id, restaurant_id, order_status)
VALUES (3, 3, 'test_rollback');
SELECT * FROM orders ORDER BY order_id;
ROLLBACK;

SELECT * FROM orders ORDER BY order_id;