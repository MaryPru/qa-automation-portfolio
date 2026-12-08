import { expect, test } from '../../src/fixtures/test';
import { Product } from '../../src/api/types';

test.describe('API: корзина', () => {
  let product: Product;

  test.beforeEach(async ({ api }) => {
    product = await api.findProduct((p) => p.in_stock && !p.is_rental);
  });

  test('новая корзина создаётся пустой', async ({ api, cartId }) => {
    const cart = await api.getCart(cartId);

    expect(cart.id).toBe(cartId);
    expect(cart.cart_items).toEqual([]);
  });

  test('добавленный товар появляется в корзине с нужным количеством', async ({ api, cartId }) => {
    await api.addToCart(cartId, product.id, 2);

    const { cart_items } = await api.getCart(cartId);
    expect(cart_items).toHaveLength(1);
    expect(cart_items[0]).toMatchObject({ product_id: product.id, quantity: 2, cart_id: cartId });
    expect(cart_items[0].product.price).toBe(product.price);
  });

  test('повторное добавление того же товара не создаёт дубль строки, а суммирует количество', async ({
    api,
    cartId,
  }) => {
    await api.addToCart(cartId, product.id, 2);
    await api.addToCart(cartId, product.id, 1);

    const { cart_items } = await api.getCart(cartId);
    expect(cart_items).toHaveLength(1);
    expect(cart_items[0].quantity).toBe(3);
  });

  test('PUT quantity перезаписывает количество, а не прибавляет', async ({ api, cartId }) => {
    await api.addToCart(cartId, product.id, 2);

    const response = await api.updateQuantityRaw(cartId, product.id, 5);

    expect(response.status()).toBe(200);
    expect((await api.getCart(cartId)).cart_items[0].quantity).toBe(5);
  });

  test('удаление товара очищает корзину', async ({ api, cartId }) => {
    await api.addToCart(cartId, product.id, 1);

    const response = await api.removeFromCartRaw(cartId, product.id);

    expect(response.status()).toBe(204);
    expect((await api.getCart(cartId)).cart_items).toEqual([]);
  });

  test('корзины изолированы: товар из одной не попадает в другую', async ({ api, cartId }) => {
    const otherCartId = await api.createCart();
    await api.addToCart(cartId, product.id, 1);

    expect((await api.getCart(otherCartId)).cart_items).toEqual([]);
  });

  test('несуществующий product_id отклоняется валидацией (422)', async ({ api, cartId }) => {
    const response = await api.addToCartRaw(cartId, 'no-such-product', 1);

    expect(response.status()).toBe(422);
    expect((await api.getCart(cartId)).cart_items).toEqual([]);
  });

  test('несуществующая корзина - 404', async ({ api }) => {
    const response = await api.getCartRaw('01m9aqyrd1er2pb8aayqz4y000');

    expect(response.status()).toBe(404);
  });
});
