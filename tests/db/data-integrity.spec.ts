import { Connection } from 'mysql2/promise';
import { expect, test } from '../../src/fixtures/test';
import { hasDatabase } from '../../src/config/env';
import { connect, integrityChecks, query } from '../../src/db/db';

test.describe('БД: целостность данных @db', () => {
  test.skip(!hasDatabase, 'DB_HOST не задан: SQL-проверки требуют локального стенда (см. README)');

  let db: Connection;

  test.beforeAll(async () => {
    db = await connect();
  });

  test.afterAll(async () => {
    await db?.end();
  });

  for (const check of integrityChecks) {
    test(`нет нарушений: ${check.name}`, async () => {
      const violations = await query(db, check.sql);

      expect(violations, `Запрос sql/checks/${check.name}.sql нашёл проблемные записи`).toEqual([]);
    });
  }
});
