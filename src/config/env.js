import dotenv from 'dotenv'; dotenv.config();
export const config = {
  port: process.env.PORT || 4000,
  jwtSecret: process.env.JWT_SECRET || 'dev',
  accessExpiry: process.env.ACCESS_TOKEN_EXPIRES || '15m',
  refreshExpiry: process.env.REFRESH_TOKEN_EXPIRES || '7d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/saas_dev'
};
