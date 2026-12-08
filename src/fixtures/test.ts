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

  homePage: async ({ page }, use) => use(new HomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
});

export { expect };
