import { expect, test } from '../../src/fixtures/test';

test.describe('API: каталог товаров', () => {
  test('GET /products возвращает страницу товаров с корректным контрактом', async ({ api }) => {
    const page = await api.getProducts({ page: 1 });

    expect(page.current_page).toBe(1);
    expect(page.data.length).toBeGreaterThan(0);
    expect(page.data.length).toBeLessThanOrEqual(page.per_page);
    expect(page.total).toBeGreaterThanOrEqual(page.data.length);

    for (const product of page.data) {
      expect(product).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          price: expect.any(Number),
          in_stock: expect.any(Boolean),
          is_rental: expect.any(Boolean),
          category: expect.objectContaining({ id: expect.any(String), name: expect.any(String) }),
          brand: expect.objectContaining({ id: expect.any(String), name: expect.any(String) }),
        }),
      );
      expect(product.price).toBeGreaterThan(0);
    }
  });

  test('пагинация: страницы не пересекаются по товарам', async ({ api }) => {
    const [first, second] = await Promise.all([api.getProducts({ page: 1 }), api.getProducts({ page: 2 })]);

    expect(second.current_page).toBe(2);
    const firstIds = new Set(first.data.map((p) => p.id));
    expect(second.data.filter((p) => firstIds.has(p.id))).toEqual([]);
  });

  test('страница за пределами каталога - пустой список, а не ошибка', async ({ api }) => {
    const { last_page } = await api.getProducts({ page: 1 });
    const response = await api.getProductsRaw({ page: last_page + 100 });

    expect(response.status()).toBe(200);
    expect((await response.json()).data).toEqual([]);
  });

  test('сортировка sort=price,desc упорядочивает цены по убыванию', async ({ api }) => {
    const prices = (await api.getProducts({ sort: 'price,desc' })).data.map((p) => p.price);

    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('фильтр between=price возвращает только товары из диапазона', async ({ api }) => {
    const [min, max] = [10, 20];
    const { data } = await api.getProducts({ between: `price,${min},${max}` });

    expect(data.length).toBeGreaterThan(0);
    for (const product of data) {
      expect(product.price, product.name).toBeGreaterThanOrEqual(min);
      expect(product.price, product.name).toBeLessThanOrEqual(max);
    }
  });

  test('фильтр by_category возвращает товары только выбранной категории', async ({ api }) => {
    const hammer = (await api.getCategories()).find((c) => c.slug === 'hammer');
    expect(hammer, 'категория hammer есть в справочнике').toBeDefined();

    const { data } = await api.getProducts({ by_category: hammer!.id });

    expect(data.length).toBeGreaterThan(0);
    expect(new Set(data.map((p) => p.category.id))).toEqual(new Set([hammer!.id]));
  });

  test('поиск находит товары по части названия', async ({ api }) => {
    const { data } = await api.searchProducts('hammer');

    expect(data.length).toBeGreaterThan(0);
    for (const product of data) expect(product.name).toMatch(/hammer/i);
  });

  test('GET /products/{id} отдаёт тот же товар, что и список', async ({ api }) => {
    const [fromList] = (await api.getProducts({ page: 1 })).data;
    const byId = await api.getProduct(fromList.id);

    expect(byId).toMatchObject({ id: fromList.id, name: fromList.name, price: fromList.price });
  });

  test('несуществующий товар - 404 с понятным сообщением', async ({ api }) => {
    const response = await api.getProductRaw('no-such-product');

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ message: 'Requested item not found' });
  });
});
