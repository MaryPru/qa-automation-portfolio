import { test as base, expect } from '@playwright/test';
import { ToolshopApi } from '../api/toolshop-api';
import { env, hasUserCredentials } from '../config/env';
import { CartPage } from '../pages/cart.page';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { ProductPage } from '../pages/product.page';

interface Fixtures {
  api: ToolshopApi;
  cartId: string;
  customerToken: string;
  homePage: HomePage;
  productPage: ProductPage;
  cartPage: CartPage;
  loginPage: LoginPage;
  failedRequests: void;
}

export const test = base.extend<Fixtures>({
  api: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: env.apiUrl,
      // без Accept Laravel на ошибку валидации отвечает 302, а не 422
      extraHTTPHeaders: { Accept: 'application/json' },
    });
    await use(new ToolshopApi(context));
    await context.dispose();
  },

  cartId: async ({ api }, use) => {
    await use(await api.createCart());
  },

  customerToken: async ({ api }, use, testInfo) => {
    testInfo.skip(!hasUserCredentials, 'USER_EMAIL / USER_PASSWORD не заданы (см. .env.example)');
    const { access_token } = await api.login(env.user.email, env.user.password);
    await use(access_token);
  },

  failedRequests: [
    async ({ page }, use, testInfo) => {
      const failed: string[] = [];
      page.on('response', (r) => {
        if (r.status() >= 400) {
          const mitigated = r.headers()['cf-mitigated'];
          failed.push(`${r.status()} ${r.request().method()} ${r.url()}${mitigated ? ` cf-mitigated=${mitigated}` : ''}`);
        }
      });
      page.on('requestfailed', (r) => failed.push(`FAILED ${r.method()} ${r.url()} ${r.failure()?.errorText ?? ''}`));
      await use();
      if (testInfo.status !== testInfo.expectedStatus && failed.length) {
        const report = failed.join('\n');
        await testInfo.attach('failed-requests', { body: report, contentType: 'text/plain' });
        console.log(`[failed requests] ${testInfo.title}\n${report}`);
      }
    },
    { auto: true },
  ],

  homePage: async ({ page }, use) => use(new HomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
});

export { expect };
