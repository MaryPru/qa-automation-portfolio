import { Locator, Page } from '@playwright/test';

export class ProductPage {
  readonly name: Locator;
  readonly unitPrice: Locator;
  readonly quantity: Locator;
  readonly addToCartButton: Locator;
  readonly toast: Locator;
  readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('product-name');
    this.unitPrice = page.getByTestId('unit-price');
    this.quantity = page.getByTestId('quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.toast = page.getByRole('alert');
    this.cartBadge = page.getByTestId('cart-quantity');
  }

  async open(productId: string): Promise<void> {
    await this.page.goto(`/product/${productId}`);
    await this.name.waitFor();
  }

  async increaseQuantity(times = 1): Promise<void> {
    for (let i = 0; i < times; i++) await this.page.getByTestId('increase-quantity').click();
  }

  async addToCart(): Promise<void> {
    const saved = this.page.waitForResponse(
      (r) => r.url().includes('/carts/') && r.request().method() === 'POST' && r.ok(),
    );
    await this.addToCartButton.click();
    await saved;
  }

  async goToCart(): Promise<void> {
    await this.page.getByTestId('nav-cart').click();
  }
}
