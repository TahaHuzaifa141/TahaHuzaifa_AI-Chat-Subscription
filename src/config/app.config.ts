import * as dotenv from 'dotenv';

dotenv.config();

export const config = {
  node: {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
  },
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'ai_chat_subscription',
  },
  openai: {
    minDelayMs: parseInt(process.env.OPENAI_MIN_DELAY_MS || '500', 10),
    maxDelayMs: parseInt(process.env.OPENAI_MAX_DELAY_MS || '2000', 10),
  },
  chat: {
    freeMessagesPerMonth: 3,
  },
  cron: {
    monthlyResetCron: process.env.MONTHLY_RESET_CRON || '0 0 1 * *',
    dailyRenewalCron: process.env.DAILY_RENEWAL_CRON || '0 1 * * *',
  },
};
