import 'dotenv/config';

const getEnv = (key: string): string => {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }

  return value;
};

export const env = {
  PORT: Number(process.env.PORT ?? 8080),
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  DATABASE_URL: getEnv('DATABASE_URL'),
  CLIENT_URL: getEnv('CLIENT_URL'),
};