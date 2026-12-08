import { expect, test } from '../../src/fixtures/test';
import { env } from '../../src/config/env';

test.describe('API: авторизация и доступ', () => {
  test('неверные учётные данные - 401 без токена в ответе', async ({ api }) => {
    const response = await api.loginRaw(`nobody-${Date.now()}@example.com`, 'wrong-password');

    expect(response.status()).toBe(401);
    expect(await response.json()).not.toHaveProperty('access_token');
  });

  test('пустой запрос на вход - 401', async ({ api }) => {
    const response = await api.loginRaw();

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: 'Invalid login request' });
  });

  for (const path of ['/users/me', '/invoices', '/users']) {
    test(`защищённый ${path} недоступен без токена`, async ({ api }) => {
      const response = await api.getAuthorized(path);

      expect(response.status()).toBe(401);
    });
  }

  test('поддельный токен не даёт доступа к профилю', async ({ api }) => {
    const response = await api.getAuthorized('/users/me', 'not.a.real.token');

    expect(response.status()).toBe(401);
  });

  test.describe('с демо-покупателем @auth', () => {
    test('успешный вход возвращает bearer-токен', async ({ api, customerToken }) => {
      expect(customerToken.split('.')).toHaveLength(3);

      const { token_type, expires_in } = await api.login(env.user.email, env.user.password);
      expect(token_type.toLowerCase()).toBe('bearer');
      expect(expires_in).toBeGreaterThan(0);
    });

    test('/users/me возвращает профиль вошедшего пользователя и не раскрывает пароль', async ({
      api,
      customerToken,
    }) => {
      const response = await api.getAuthorized('/users/me', customerToken);

      expect(response.status()).toBe(200);
      const profile = await response.json();
      expect(profile.email).toBe(env.user.email);
      expect(profile).not.toHaveProperty('password');
    });

    test('покупатель не может получить список всех пользователей (только admin)', async ({
      api,
      customerToken,
    }) => {
      const response = await api.getAuthorized('/users', customerToken);

      expect([401, 403]).toContain(response.status());
    });
  });
});
