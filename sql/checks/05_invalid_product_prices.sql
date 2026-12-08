-- Товары с нулевой/отрицательной ценой или отрицательным остатком.
SELECT id, name, price, stock
FROM products
WHERE price <= 0 OR stock < 0;
