-- Строки счёта без самого счёта.
SELECT ii.id, ii.invoice_id
FROM invoice_items ii
LEFT JOIN invoices i ON i.id = ii.invoice_id
WHERE i.id IS NULL;
