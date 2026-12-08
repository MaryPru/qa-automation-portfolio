-- Email - логин пользователя, дублей быть не должно.
SELECT email, COUNT(*) AS user_count
FROM users
GROUP BY email
HAVING COUNT(*) > 1;
