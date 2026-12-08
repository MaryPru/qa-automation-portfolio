import { Connection } from 'mysql2/promise';
import { expect, test } from '../../src/fixtures/test';
import { hasDatabase } from '../../src/config/env';
import { connect, query } from '../../src/db/db';
import { Product } from '../../src/api/types';

interface CartItemRow {
  product_id: string;
  quantity: number;
}

const cartRows = (db: Connection, cartId: string) =>
  query<CartItemRow>(db, 'SELECT product_id, quantity FROM cart_items WHERE cart_id = ?', [cartId]);

test.describe('API -> БД: корзина сохраняется корректно @db', () => {
  test.skip(!hasDatabase, 'DB_HOST не задан: SQL-проверки требуют локального стенда (см. README)');

  let db: Connection;
  let product: Product;

  test.beforeAll(async () => {
    db = await connect();
  });

  test.afterAll(async () => {
    await db?.end();
  });

  test.beforeEach(async ({ api }) => {
    product = await api.findProduct((p) => p.in_stock && !p.is_rental);
  });

  test.afterEach(async ({ cartId }) => {
    await db.execute('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
    await db.execute('DELETE FROM carts WHERE id = ?', [cartId]);
  });

  test('POST /carts создаёт ровно одну запись в таблице carts', async ({ cartId }) => {
    const rows = await query(db, 'SELECT id FROM carts WHERE id = ?', [cartId]);

    expect(rows).toHaveLength(1);
  });

  test('добавленный через API товар записан в cart_items с верным количеством', async ({ api, cartId }) => {
    await api.addToCart(cartId, product.id, 2);

    expect(await cartRows(db, cartId)).toEqual([{ product_id: product.id, quantity: 2 }]);
  });

  test('повторное добавление не создаёт дубль строки в БД', async ({ api, cartId }) => {
    await api.addToCart(cartId, product.id, 2);
    await api.addToCart(cartId, product.id, 1);

    expect(await cartRows(db, cartId)).toEqual([{ product_id: product.id, quantity: 3 }]);
  });

  test('удаление товара через API удаляет строку из cart_items', async ({ api, cartId }) => {
    await api.addToCart(cartId, product.id, 1);
    await api.removeFromCartRaw(cartId, product.id);

    expect(await cartRows(db, cartId)).toEqual([]);
  });

  test('отклонённый запрос (422) не оставляет следов в БД', async ({ api, cartId }) => {
    await api.addToCartRaw(cartId, 'no-such-product', 1);

    expect(await cartRows(db, cartId)).toEqual([]);
  });

  test('цена товара в API совпадает с ценой в таблице products', async () => {
    const [row] = await query<{ price: number }>(db, 'SELECT price FROM products WHERE id = ?', [product.id]);

    expect(row.price).toBe(product.price);
  });
});
