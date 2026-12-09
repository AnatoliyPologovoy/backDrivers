import dotenv from 'dotenv';
import type { SignOptions } from 'jsonwebtoken';

dotenv.config();

const env = process.env;

export const ADMIN_USERNAME = env.ADMIN_USERNAME || 'admin';
export const ADMIN_PASSWORD = env.ADMIN_PASSWORD || 'qwerty';
const isDev = env.NODE_ENV === 'development';

export const SETTINGS = {
  PORT: env.PORT || 5001,
  MONGO_URI: isDev ? env.MONGODB_LOCAL_URI : env.MONGODB_URI,
  MONGO_ATLAS_URI: env.MONGODB_URI, //локально работает без vpn
  DB_NAME: 'backDrivers',
  AC_KEY: env.AC_KEY || 'qwerty',
  AC_TIME: (env.AC_TIME || '10s') as SignOptions['expiresIn'],
  GMAIL_USER: env.GMAIL_USER,
  GMAIL_PASSWORD: env.GMAIL_PASSWORD,
  REFRESH_TOKEN_TIME: (env.REFRESH_TOKEN_TIME ||
    '20s') as SignOptions['expiresIn'],
};
