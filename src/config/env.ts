import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const str = (name: string, fallback = ''): string => process.env[name]?.trim() || fallback;

export const env = {
  baseUrl: str('BASE_URL', 'https://practicesoftwaretesting.com'),
  apiUrl: str('API_URL', 'https://api.practicesoftwaretesting.com'),
  user: {
    email: str('USER_EMAIL'),
    password: str('USER_PASSWORD'),
  },
  db: {
    host: str('DB_HOST'),
    port: Number(str('DB_PORT', '3306')),
    user: str('DB_USER', 'root'),
    password: str('DB_PASSWORD', 'root'),
    database: str('DB_NAME', 'toolshop'),
  },
  isCI: Boolean(process.env.CI),
};

export const hasUserCredentials = Boolean(env.user.email && env.user.password);
export const hasDatabase = Boolean(env.db.host);
