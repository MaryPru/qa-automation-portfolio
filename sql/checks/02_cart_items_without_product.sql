-- Позиции корзины, ссылающиеся на удалённый товар.
SELECT ci.id, ci.product_id
FROM cart_items ci
LEFT JOIN products p ON p.id = ci.product_id
WHERE p.id IS NULL;
