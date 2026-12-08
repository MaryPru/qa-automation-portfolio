-- Один и тот же товар должен занимать в корзине одну строку (количество суммируется).
SELECT cart_id, product_id, COUNT(*) AS line_count
FROM cart_items
GROUP BY cart_id, product_id
HAVING COUNT(*) > 1;
