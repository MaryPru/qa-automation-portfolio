import { expect, test } from '../../src/fixtures/test';
import { Product } from '../../src/api/types';
import { money } from '../../src/pages/price';

test.describe('UI: корзина', () => {
  let product: Product;

  test.beforeEach(async ({ api, productPage }) => {
    product = await api.findProduct((p) => p.in_stock && !p.is_rental);
    await productPage.open(product.id);
  });

  test('добавление товара показывает уведомление и счётчик в шапке', async ({ productPage }) => {
    await productPage.increaseQuantity();
    await productPage.addToCart();

    await expect(productPage.toast).toContainText('Product added to shopping cart');
    await expect(productPage.cartBadge).toHaveText('2');
  });

  test('в корзине сумма строки = цена x количество, итог = сумма строк', async ({ productPage, cartPage }) => {
    await productPage.increaseQuantity(2);
    await productPage.addToCart();
    await productPage.goToCart();

    await expect(cartPage.productTitles).toHaveText([product.name]);
    await expect(cartPage.quantityInputs.first()).toHaveValue('3');
    expect(await cartPage.linePrice(0)).toBe(money(product.price * 3));
    expect(await cartPage.totalPrice()).toBe(money(product.price * 3));
  });

  test('изменение количества в корзине пересчитывает итог', async ({ productPage, cartPage }) => {
    await productPage.addToCart();
    await productPage.goToCart();

    await cartPage.setQuantity(0, 4);

    await expect(cartPage.total).toHaveText(`$${money(product.price * 4).toFixed(2)}`);
    await expect(productPage.cartBadge).toHaveText('4');
  });

  test('корзина сохраняется при переходе на витрину и обратно', async ({ page, productPage, cartPage }) => {
    await productPage.addToCart();
    await productPage.goToCart();
    await expect(cartPage.productTitles).toHaveText([product.name]);

    await page.getByTestId('nav-home').click();
    await expect(page.locator('a[data-test^="product-"]').first()).toBeVisible();
    await productPage.goToCart();

    await expect(cartPage.productTitles).toHaveText([product.name]);
    await expect(cartPage.quantityInputs.first()).toHaveValue('1');
  });
});
