# QA Automation Portfolio - Toolshop

Автотесты интернет-магазина на **Playwright + TypeScript**: UI, REST API и SQL-проверки базы данных в одном проекте.

Тестируемое приложение - [Toolshop](https://github.com/testsmith-io/practice-software-testing) (Practice Software Testing): open-source демо-магазин инструментов, созданный специально для практики автоматизации. У него есть витрина (Angular), REST API со Swagger (Laravel) и база MariaDB.

| Слой | Что показано | Тестов |
|------|--------------|:------:|
| **API** | контракт ответов, пагинация, фильтры и сортировка, корзина (CRUD), негативные сценарии, права доступа | 26 |
| **UI** | поиск, сортировка, корзина и пересчёт сумм, вход, сверка UI и API | 13 |
| **SQL** | связка "действие через API -> запись в БД", целостность данных | 14 |
| **CI** | GitHub Actions: UI + API на публичном стенде, API + SQL на стенде в Docker | - |
| **Отчёты** | Playwright HTML Report, Allure, trace / скриншот / видео при падении | - |

Полный список сценариев: [docs/TEST_CASES.md](docs/TEST_CASES.md).

## Быстрый старт

Нужен только Node.js 20+. Docker и база данных **не требуются** - UI- и API-тесты идут на публичный демо-стенд.

```bash
npm ci
npx playwright install chromium
npm test
```

Тесты с авторизацией (`@auth`) включаются, когда заданы учётные данные демо-покупателя:

```bash
cp .env.example .env
```

| Команда | Что делает |
|---------|------------|
| `npm test` | все тесты |
| `npm run test:api` | только API |
| `npm run test:ui` | только UI (headless) |
| `npm run test:headed` | UI с открытым браузером |
| `npm run test:db` | только SQL-проверки |
| `npm run report` | открыть HTML-отчёт Playwright |
| `npm run allure:generate && npm run allure:open` | собрать и открыть Allure-отчёт |
| `npm run typecheck` | проверка типов |

## SQL-проверки

У публичного стенда доступа к базе нет, поэтому тесты `@db` включаются, только когда задан `DB_HOST`, и работают с локальной копией Toolshop.

**Без установки чего-либо:** эти тесты выполняются в GitHub Actions (job `API + SQL`) - результат виден во вкладке Actions репозитория.

**Локально (нужен Docker):**

```bash
git clone https://github.com/testsmith-io/practice-software-testing.git toolshop
cd toolshop
docker compose -f docker-compose.yml up -d mariadb laravel-api web
docker compose -f docker-compose.yml exec -T -u root laravel-api composer install --no-dev --optimize-autoloader --ignore-platform-req=ext-ffi
docker compose -f docker-compose.yml exec -T laravel-api php artisan migrate:refresh --seed
```

Затем в `.env` этого проекта раскомментировать блок с `API_URL=http://localhost:8091` и `DB_*` и запустить `npm run test:api && npm run test:db`.

## Структура

```
├── src/
│   ├── config/env.ts          настройки окружения (.env / CI), без секретов в коде
│   ├── api/                   типизированный клиент REST API
│   ├── pages/                 Page Object'ы: витрина, товар, корзина, вход
│   ├── db/db.ts               подключение к БД, параметризованные запросы
│   └── fixtures/test.ts       фикстуры: api, cartId, customerToken, страницы
├── tests/
│   ├── api/                   каталог, корзина, авторизация
│   ├── ui/                    каталог, корзина, вход
│   └── db/                    API -> БД, целостность данных
├── sql/checks/                SQL-запросы целостности (должны возвращать 0 строк)
├── docs/TEST_CASES.md         перечень сценариев
└── .github/workflows/tests.yml
```

## Принятые решения

- **Тесты не зависят от конкретных данных.** Публичный стенд общий, данные на нём меняются. Товар для сценария подбирается через API по условию ("в наличии", "нет в наличии"), ожидаемые суммы считаются из его цены, а не захардкожены.
- **Каждый тест изолирован.** Своя корзина и свой контекст браузера; порядок запуска не важен, тесты идут параллельно.
- **Подготовка через API, проверка через UI.** UI-тест не тратит время на шаги, которые не являются предметом проверки.
- **Локаторы - по `data-test`**, а не по CSS-классам и тексту: вёрстка может меняться, атрибуты для тестов стабильны.
- **Без `waitForTimeout`.** Ожидания привязаны к событиям: ответ сервера, появление элемента.
- **Деньги сравниваются после округления до центов**, чтобы не ловить ошибки плавающей точки.
- **SQL - только через плейсхолдеры.** Проверки целостности лежат отдельными `.sql`-файлами: их можно выполнить вручную в DBeaver, а тест подхватывает новый файл автоматически.
- **Тесты БД убирают за собой** созданные корзины.
- **Секреты не хранятся в репозитории.** `.env` в `.gitignore`; в `.env.example` - только публичные демо-значения из документации Toolshop.

## Что стоит знать о стенде

- Без заголовка `Accept: application/json` API отвечает на ошибку валидации редиректом `302` вместо `422` - клиент всегда передаёт этот заголовок.
- Витрина запрашивает список товаров HTTP-методом `QUERY` (параметры в теле), поэтому ожидание в Page Object привязано к пути запроса, а не к query-строке.
