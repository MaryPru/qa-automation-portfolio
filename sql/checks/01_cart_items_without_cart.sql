-- Позиции корзины, у которых нет самой корзины ("висячие" строки).
SELECT ci.id, ci.cart_id
FROM cart_items ci
LEFT JOIN carts c ON c.id = ci.cart_id
WHERE c.id IS NULL;
