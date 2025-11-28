import { MonthlyUsage } from '../entities/MonthlyUsage';

export interface IUsageRepository {
  findByUserId(userId: string): Promise<MonthlyUsage | null>;
  save(usage: MonthlyUsage): Promise<MonthlyUsage>;
  resetAllUsages(): Promise<number>;
}
