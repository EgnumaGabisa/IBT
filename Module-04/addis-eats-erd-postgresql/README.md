# Addis Eats — PostgreSQL 18.7 ERD & Schema

Relational database design and verification for **Addis Eats** on Windows 10 using PostgreSQL 18.7 (`127.0.0.1:5432`) and pgAdmin 4 v9.20.

## Tables (6)
- `customers`, `restaurants`, `menu_items`, `orders`, `order_items`, `payments`

## Verified Results
- Gross revenue (ETB): Habesha Kitchen (860), Pasta Corner (180), Kaffa Bistro (0), Empty Bistro (0).
- Unpaid orders: #2 (Hana Tadesse), #3 (Dawit Bekele).
- FK test: `customer_id = 999999` rejected inside `BEGIN; ... ROLLBACK;`.
