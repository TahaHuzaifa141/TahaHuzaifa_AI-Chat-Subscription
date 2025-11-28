import { Repository } from 'typeorm';
import { MonthlyUsage } from '@modules/chat/domain/entities/MonthlyUsage';
import { IUsageRepository } from '@modules/chat/domain/repositories/IUsageRepository';
import { MonthlyUsageEntity } from '@shared/infrastructure/database/entities/MonthlyUsageEntity';

export class TypeORMUsageRepository implements IUsageRepository {
  constructor(private readonly repository: Repository<MonthlyUsageEntity>) {}

  async findByUserId(userId: string): Promise<MonthlyUsage | null> {
    const entity = await this.repository.findOne({ where: { userId } });
    return entity ? this.toDomain(entity) : null;
  }

  async save(usage: MonthlyUsage): Promise<MonthlyUsage> {
    const entity = this.toEntity(usage);
    const saved = await this.repository.save(entity);
    return this.toDomain(saved);
  }

  async resetAllUsages(): Promise<number> {
    const now = new Date();
    const result = await this.repository
      .createQueryBuilder()
      .update(MonthlyUsageEntity)
      .set({
        freeMessagesUsed: 0,
        lastResetDate: now,
      })
      .execute();

    return result.affected || 0;
  }

  private toDomain(entity: MonthlyUsageEntity): MonthlyUsage {
    return new MonthlyUsage(
      entity.id,
      entity.userId,
      entity.freeMessagesUsed,
      entity.lastResetDate,
    );
  }

  private toEntity(usage: MonthlyUsage): MonthlyUsageEntity {
    const entity = new MonthlyUsageEntity();
    entity.id = usage.id;
    entity.userId = usage.userId;
    entity.freeMessagesUsed = usage.freeMessagesUsed;
    entity.lastResetDate = usage.lastResetDate;
    return entity;
  }
}
