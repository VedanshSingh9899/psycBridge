import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.join(import.meta.dirname, ".env"),
});

export default {
  PORT: process.env.PORT || 3000,
  SERVER_PORT: process.env.PORT || 3000,
  HOST: process.env.HOST || 'localhost',
  API_PREFIX: process.env.API_PREFIX || '',
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  PG_HOST: process.env.PG_HOST || 'localhost',
  PG_PORT: Number(process.env.PG_PORT) || 5432,
  PG_USER: process.env.PG_USER || 'postgres',
  PG_PASSWORD: process.env.PG_PASSWORD || 'vedansh',
  PG_DATABASE: process.env.PG_DATABASE || 'sanshrita',
  PG_SSL: process.env.PG_SSL === 'true',
  PG_POOL_MAX: Number(process.env.PG_POOL_MAX) || 10,
  PG_IDLE_TIMEOUT_MS: Number(process.env.PG_IDLE_TIMEOUT_MS) || 30000,
  PG_CONN_TIMEOUT_MS: Number(process.env.PG_CONN_TIMEOUT_MS) || 2000,

  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',

  SMTP_HOST: process.env.SMTP_HOST ,
  SMTP_AUTH: process.env.SMTP_AUTH || 'false',
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS ,
  SMTP_PORT: Number(process.env.SMTP_PORT) || 465,

  JWT_SECRET: process.env.JWT_SECRET || 'your_jwt_secret_key',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1h',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  OTP_EXPIRATION: Number(process.env.OTP_EXPIRATION) || 300,

  // ---- Google OAuth (space reserved) ----
  // Set CLIENT_ID/CLIENT_SECRET + REDIRECT_URI to enable GET /auth/google.
  // While empty, the endpoints answer with GOOGLE_NOT_CONFIGURED (501).
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',
  GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/auth/google/callback',
  GOOGLE_AUTH_SCOPES: process.env.GOOGLE_AUTH_SCOPES || 'openid email profile',
  GOOGLE_STATE_TTL_SEC: Number(process.env.GOOGLE_STATE_TTL_SEC) || 600,
  // Roles the OAuth callback may assign via state hint (KISS: first matching role wins).
  GOOGLE_DEFAULT_INSTITUTE_ID: process.env.GOOGLE_DEFAULT_INSTITUTE_ID || '',

  // Worker socket
  WORKER_SOCKET_HOST: process.env.WORKER_SOCKET_HOST || '127.0.0.1',
  WORKER_SOCKET_PORT: Number(process.env.WORKER_SOCKET_PORT) || 4500,

  // Heartbeat
  HEARTBEAT_INTERVAL_MS: Number(process.env.HEARTBEAT_INTERVAL_MS) || 15000,
  HEARTBEAT_TIMEOUT_MS: Number(process.env.HEARTBEAT_TIMEOUT_MS) || 45000,

  // Retry backoff
  REDIS_RETRY_MIN_MS: Number(process.env.REDIS_RETRY_MIN_MS) || 1000,
  REDIS_RETRY_MAX_MS: Number(process.env.REDIS_RETRY_MAX_MS) || 30000,
  REDIS_RETRY_FACTOR: Number(process.env.REDIS_RETRY_FACTOR) || 2,
  PG_RETRY_MIN_MS: Number(process.env.PG_RETRY_MIN_MS) || 1000,
  PG_RETRY_MAX_MS: Number(process.env.PG_RETRY_MAX_MS) || 30000,
  PG_RETRY_FACTOR: Number(process.env.PG_RETRY_FACTOR) || 2,
  SOCKET_RETRY_MIN_MS: Number(process.env.SOCKET_RETRY_MIN_MS) || 1000,
  SOCKET_RETRY_MAX_MS: Number(process.env.SOCKET_RETRY_MAX_MS) || 30000,

  // Worker restart
  WORKER_MAX_RESTARTS: Number(process.env.WORKER_MAX_RESTARTS) || 5,
  WORKER_RESTART_WINDOW_MS: Number(process.env.WORKER_RESTART_WINDOW_MS) || 60000,
};