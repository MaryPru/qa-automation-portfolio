import { expect, test } from '../../src/fixtures/test';
import { env, hasUserCredentials } from '../../src/config/env';

test.describe('UI: вход в аккаунт', () => {
  test('пустая форма показывает ошибки обязательных полей', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.submit();

    await expect(loginPage.emailError).toHaveText('Email is required');
    await expect(loginPage.passwordError).toHaveText('Password is required');
  });

  test('неверные учётные данные - общая ошибка без подсказки, что именно неверно', async ({ page, loginPage }) => {
    await loginPage.open();
    await loginPage.login(`nobody-${Date.now()}@example.com`, 'wrong-password');

    await expect(loginPage.loginError).toHaveText('Invalid email or password');
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('аноним при переходе в личный кабинет попадает на форму входа', async ({ page }) => {
    await page.goto('/account');

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('покупатель входит и попадает в личный кабинет @auth', async ({ page, loginPage }) => {
    test.skip(!hasUserCredentials, 'USER_EMAIL / USER_PASSWORD не заданы (см. .env.example)');

    await loginPage.open();
    await loginPage.login(env.user.email, env.user.password);

    await expect(page).toHaveURL(/\/account/);
    await expect(page.getByTestId('nav-sign-in')).toBeHidden();
  });
});
