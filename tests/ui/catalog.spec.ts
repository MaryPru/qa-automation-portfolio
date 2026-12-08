import { expect, test } from '../../src/fixtures/test';

test.describe('UI: каталог', () => {
  test.describe('витрина', () => {
    test.beforeEach(async ({ homePage }) => {
      await homePage.open();
    });

    test('поиск показывает только подходящие товары', async ({ homePage }) => {
      await homePage.search('hammer');

      await expect(homePage.searchCaption).toHaveText('Searched for: hammer');
      const names = await homePage.productNames.allInnerTexts();
      expect(names.length).toBeGreaterThan(0);
      for (const name of names) expect(name).toMatch(/hammer/i);
    });

    test('поиск без результатов показывает понятное сообщение', async ({ homePage }) => {
      await homePage.search('zzzqqq-no-such-tool');

      await expect(homePage.noResults).toHaveText('There are no products found.');
      await expect(homePage.productCards).toHaveCount(0);
    });

    test('сортировка "Price (High - Low)" упорядочивает цены по убыванию', async ({ homePage }) => {
      await homePage.sortBy('Price (High - Low)');

      const prices = await homePage.prices();
      expect(prices.length).toBeGreaterThan(1);
      expect(prices).toEqual([...prices].sort((a, b) => b - a));
    });
  });

  test('цена на странице товара совпадает с ценой из API', async ({ api, productPage }) => {
    const product = await api.findProduct((p) => p.in_stock && !p.is_rental);

    await productPage.open(product.id);

    await expect(productPage.name).toHaveText(product.name);
    await expect(productPage.unitPrice).toHaveText(product.price.toFixed(2));
  });

  test('товар не в наличии нельзя добавить в корзину', async ({ api, productPage }) => {
    const soldOut = await api.findProduct((p) => !p.in_stock);

    await productPage.open(soldOut.id);

    await expect(productPage.addToCartButton).toBeDisabled();
  });
});
