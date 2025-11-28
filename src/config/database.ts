import { DataSource } from 'typeorm';
import { config } from './app.config';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.database.host,
  port: config.database.port,
  username: config.database.username,
  password: config.database.password,
  database: config.database.database,
  synchronize: false, // Use migrations in production
  logging: config.node.env === 'development',
  entities: ['src/shared/infrastructure/database/entities/**/*.ts'],
  migrations: ['src/shared/infrastructure/database/migrations/**/*.ts'],
  subscribers: [],
});

export const initializeDatabase = async (): Promise<DataSource> => {
  try {
    await AppDataSource.initialize();
    // eslint-disable-next-line no-console
    console.log('✅ Database connection established');
    return AppDataSource;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('❌ Database connection failed:', error);
    throw error;
  }
};
