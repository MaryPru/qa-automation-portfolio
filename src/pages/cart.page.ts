import { Locator, Page } from '@playwright/test';
import { parsePrice } from './price';

export class CartPage {
  readonly productTitles: Locator;
  readonly quantityInputs: Locator;
  readonly unitPrices: Locator;
  readonly linePrices: Locator;
  readonly total: Locator;

  constructor(private readonly page: Page) {
    this.productTitles = page.getByTestId('product-title');
    this.quantityInputs = page.getByTestId('product-quantity');
    this.unitPrices = page.getByTestId('product-price');
    this.linePrices = page.getByTestId('line-price');
    this.total = page.getByTestId('cart-total');
  }

  async setQuantity(row: number, quantity: number): Promise<void> {
    const updated = this.page.waitForResponse(
      (r) => r.url().includes('/product/quantity') && r.request().method() === 'PUT' && r.ok(),
    );
    const input = this.quantityInputs.nth(row);
    await input.fill(String(quantity));
    await input.blur();
    await updated;
  }

  async linePrice(row: number): Promise<number> {
    return parsePrice(await this.linePrices.nth(row).innerText());
  }

  async totalPrice(): Promise<number> {
    return parsePrice(await this.total.innerText());
  }
}
