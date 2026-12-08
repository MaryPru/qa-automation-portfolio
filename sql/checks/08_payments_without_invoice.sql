-- Платежи, не привязанные к существующему счёту.
SELECT p.id, p.invoice_id
FROM payments p
LEFT JOIN invoices i ON i.id = p.invoice_id
WHERE i.id IS NULL;
