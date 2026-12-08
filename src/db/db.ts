import fs from 'node:fs';
import path from 'node:path';
import mysql, { Connection, RowDataPacket } from 'mysql2/promise';
import { env } from '../config/env';

export const connect = (): Promise<Connection> =>
  mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    decimalNumbers: true,
  });

export async function query<T = Record<string, unknown>>(
  db: Connection,
  sql: string,
  params: (string | number)[] = [],
): Promise<T[]> {
  const [rows] = await db.execute<RowDataPacket[]>(sql, params);
  return rows as T[];
}

const CHECKS_DIR = path.resolve(__dirname, '../../sql/checks');

export const integrityChecks = fs
  .readdirSync(CHECKS_DIR)
  .filter((file) => file.endsWith('.sql'))
  .sort()
  .map((file) => ({ name: file.replace(/\.sql$/, ''), sql: fs.readFileSync(path.join(CHECKS_DIR, file), 'utf8') }));
