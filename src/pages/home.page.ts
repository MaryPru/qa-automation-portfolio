import { Locator, Page } from '@playwright/test';
import { parsePrice } from './price';

export type SortOption = 'Name (A - Z)' | 'Name (Z - A)' | 'Price (High - Low)' | 'Price (Low - High)';

export class HomePage {
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly searchCaption: Locator;
  readonly noResults: Locator;

  constructor(private readonly page: Page) {
    this.productCards = page.locator('a[data-test^="product-"]');
    this.productNames = page.getByTestId('product-name');
    this.productPrices = page.getByTestId('product-price');
    this.searchCaption = page.getByTestId('search-caption');
    this.noResults = page.getByTestId('no-results');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
    await this.productCards.first().waitFor();
  }

  async search(query: string): Promise<void> {
    await this.page.getByTestId('search-query').fill(query);
    await this.page.getByTestId('search-submit').click();
    await this.page.getByTestId('search_completed').waitFor();
  }

  async sortBy(option: SortOption): Promise<void> {
    // список запрашивается методом QUERY, параметры в теле
    const listReloaded = this.page.waitForResponse((r) => new URL(r.url()).pathname === '/products' && r.ok());
    await this.page.getByTestId('sort').selectOption({ label: option });
    await listReloaded;
    await this.page.getByTestId('sorting_completed').waitFor();
  }

  async prices(): Promise<number[]> {
    return (await this.productPrices.allInnerTexts()).map(parsePrice);
  }

  async openProduct(name: string): Promise<void> {
    await this.productCards.filter({ hasText: name }).first().click();
  }
}
