-- Нулевое или отрицательное количество в корзинах и счетах.
SELECT 'cart_items' AS source, id, quantity FROM cart_items WHERE quantity <= 0
UNION ALL
SELECT 'invoice_items' AS source, id, quantity FROM invoice_items WHERE quantity <= 0;
