# QA Automation Portfolio - Toolshop

Автотесты интернет-магазина на **Playwright + TypeScript**: UI, REST API и SQL-проверки базы данных в одном проекте.

Тестируемое приложение - [Toolshop](https://github.com/testsmith-io/practice-software-testing) (Practice Software Testing): open-source демо-магазин инструментов, созданный специально для практики автоматизации. У него есть витрина (Angular), REST API со Swagger (Laravel) и база MariaDB.

| Слой | Что показано | Тестов |
|------|--------------|:------:|
| **API** | контракт ответов, пагинация, фильтры и сортировка, корзина (CRUD), негативные сценарии, права доступа | 26 |
| **UI** | поиск, сортировка, корзина и пересчёт сумм, вход, сверка UI и API | 13 |
| **SQL** | связка "действие через API -> запись в БД", целостность данных | 14 |
| **CI** | GitHub Actions: API на публичном стенде, все тесты на стенде в Docker | - |
| **Отчёты** | Playwright HTML Report, Allure, trace / скриншот / видео при падении | - |

Полный список сценариев: [docs/TEST_CASES.md](docs/TEST_CASES.md).

## Быстрый старт

Нужен только Node.js 20+. Docker и база данных **не требуются**: UI- и API-тесты идут на публичный демо-стенд.

```bash
git clone https://github.com/MaryPru/qa-automation-portfolio.git
cd qa-automation-portfolio
npm ci
npx playwright install chromium
cp .env.example .env
npm test
```

Ожидаемый результат: `39 passed, 14 skipped`. Пропущенные 14 - это SQL-проверки, им нужна база (см. ниже).

`cp .env.example .env` включает 4 теста со входом покупателя (`@auth`). Без файла `.env` они пропускаются, остальные работают.

## Запуск по частям

| Команда | Что делает |
|---------|------------|
| `npm test` | все тесты |
| `npm run test:api` | только API |
| `npm run test:ui` | только UI, браузер скрыт |
| `npm run test:headed` | UI с открытым браузером |
| `npm run test:db` | только SQL-проверки |
| `npx playwright test tests/api/cart.spec.ts` | один файл |
| `npx playwright test -g "дубль"` | тесты, в названии которых есть слово |
| `npx playwright test --grep @auth` | тесты с тегом |
| `npx playwright test --ui` | интерактивный режим Playwright |
| `npm run typecheck` | проверка типов |

## Отчёты

Отчёты создаются после каждого запуска тестов.

| Отчёт | Команда | Что внутри |
|-------|---------|------------|
| Playwright HTML | `npm run report` | список тестов, шаги, время, для упавших - скриншот, видео и trace |
| Allure | `npm run allure:generate`, затем `npm run allure:open` | сводка, графики, группировка по наборам |

Trace упавшего теста (пошаговая запись с состоянием страницы) открывается прямо из HTML-отчёта или командой `npx playwright show-trace <путь к trace.zip>` - путь печатается в терминале при падении.

## SQL-проверки

У публичного стенда доступа к базе нет, поэтому тесты `@db` включаются, только когда задан `DB_HOST`, и работают с локальной копией Toolshop.

**Без установки чего-либо:** эти тесты выполняются в GitHub Actions, задание "UI + API + SQL". Результат виден во вкладке Actions репозитория.

**Локально** нужен Docker Desktop. Копию Toolshop поднимаем в соседней папке:

```bash
git clone https://github.com/testsmith-io/practice-software-testing.git toolshop
cd toolshop
docker compose -f docker-compose.yml up -d mariadb laravel-api web
docker compose -f docker-compose.yml exec -T -u root laravel-api composer install --no-dev --optimize-autoloader --ignore-platform-req=ext-ffi
docker compose -f docker-compose.yml exec -T -u root laravel-api sh -c "chown -R www-data /var/www && chmod 777 /var/www"
docker compose -f docker-compose.yml exec -T laravel-api php artisan migrate:refresh --seed
```

Проверка, что стенд поднялся: `http://localhost:8091/status` отдаёт JSON с `"app_name":"Toolshop"`.

Запуск тестов из папки этого проекта:

```bash
API_URL=http://localhost:8091 DB_HOST=127.0.0.1 npx playwright test --project=api --project=db
```

Ожидаемый результат: `40 passed`. Переменные заданы в команде, поэтому `.env` менять не нужно. Параметры подключения к базе по умолчанию: порт `3306`, пользователь `root`, пароль `root`, база `toolshop`; их можно переопределить переменными `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`.

Остановить стенд: `docker compose -f docker-compose.yml down` в папке `toolshop`.

## CI

Тесты запускаются в GitHub Actions при каждом push, в pull request, вручную и раз в неделю. Два задания:

| Задание | Где | Что запускает |
|---------|-----|---------------|
| API (публичный демо-стенд) | practicesoftwaretesting.com | API-тесты |
| UI + API + SQL (локальный стенд в Docker) | копия Toolshop, поднятая в самом задании | все тесты |

UI-тесты в CI идут только на локальной копии. Публичный стенд закрыт защитой Cloudflare: браузеру с адресов GitHub она через несколько секунд начинает отдавать проверку вместо страниц (`403`, `cf-mitigated: challenge`). С домашнего адреса этого нет, поэтому локально UI-тесты работают и на публичном стенде.

HTML-отчёт каждого задания сохраняется в артефактах запуска.

Чтобы в задании на публичном стенде выполнялись тесты `@auth`, в настройках репозитория (Settings -> Secrets and variables -> Actions) нужны переменная `USER_EMAIL` и секрет `USER_PASSWORD` со значениями из `.env.example`.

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

- База публичного стенда периодически пересоздаётся, идентификаторы товаров при этом меняются. Поэтому в тестах нет захардкоженных id.
- Без заголовка `Accept: application/json` API отвечает на ошибку валидации редиректом `302` вместо `422` - клиент всегда передаёт этот заголовок.
- Витрина запрашивает список товаров HTTP-методом `QUERY` (параметры в теле), поэтому ожидание в Page Object привязано к пути запроса, а не к query-строке.
