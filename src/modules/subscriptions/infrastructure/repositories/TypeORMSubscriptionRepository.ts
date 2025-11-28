import { Repository } from 'typeorm';
import { SubscriptionBundle } from '@modules/subscriptions/domain/entities/SubscriptionBundle';
import { BillingCycle } from '@modules/subscriptions/domain/entities/BillingCycle';
import { SubscriptionTier } from '@modules/subscriptions/domain/entities/SubscriptionTier';
import { PaymentStatus } from '@modules/subscriptions/domain/entities/SubscriptionBundle';
import { ISubscriptionRepository } from '@modules/subscriptions/domain/repositories/ISubscriptionRepository';
import { SubscriptionBundleEntity } from '@shared/infrastructure/database/entities/SubscriptionBundleEntity';

export class TypeORMSubscriptionRepository implements ISubscriptionRepository {
  constructor(private readonly repository: Repository<SubscriptionBundleEntity>) {}

  async save(subscription: SubscriptionBundle): Promise<SubscriptionBundle> {
    const entity = this.toEntity(subscription);
    const saved = await this.repository.save(entity);
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<SubscriptionBundle | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByUserId(userId: string): Promise<SubscriptionBundle[]> {
    const entities = await this.repository.find({
      where: { userId },
      order: { startDate: 'DESC' },
    });
    return entities.map((e: SubscriptionBundleEntity) => this.toDomain(e));
  }

  async findActiveByUserId(userId: string): Promise<SubscriptionBundle[]> {
    const entities = await this.repository
      .createQueryBuilder('sub')
      .where('sub.user_id = :userId', { userId })
      .andWhere('sub.is_active = :isActive', { isActive: true })
      .andWhere('sub.end_date > :now', { now: new Date() })
      .orderBy('sub.remaining_messages', 'DESC', 'NULLS LAST')
      .getMany();

    return entities.map((e: SubscriptionBundleEntity) => this.toDomain(e));
  }

  async findSubscriptionsForRenewal(): Promise<SubscriptionBundle[]> {
    const now = new Date();
    const entities = await this.repository
      .createQueryBuilder('sub')
      .where('sub.auto_renew = :autoRenew', { autoRenew: true })
      .andWhere('sub.is_active = :isActive', { isActive: true })
      .andWhere('sub.renewal_date <= :now', { now })
      .getMany();

    return entities.map((e: SubscriptionBundleEntity) => this.toDomain(e));
  }

  async update(subscription: SubscriptionBundle): Promise<SubscriptionBundle> {
    const entity = this.toEntity(subscription);
    const updated = await this.repository.save(entity);
    return this.toDomain(updated);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  private toDomain(entity: SubscriptionBundleEntity): SubscriptionBundle {
    return new SubscriptionBundle(
      entity.id,
      entity.userId,
      entity.tier as SubscriptionTier,
      entity.maxMessages,
      entity.remainingMessages,
      Number(entity.price),
      entity.billingCycle as BillingCycle,
      entity.autoRenew,
      entity.isActive,
      entity.startDate,
      entity.endDate,
      entity.renewalDate,
      entity.paymentStatus as PaymentStatus,
    );
  }

  private toEntity(subscription: SubscriptionBundle): SubscriptionBundleEntity {
    const entity = new SubscriptionBundleEntity();
    entity.id = subscription.id;
    entity.userId = subscription.userId;
    entity.tier = subscription.tier;
    entity.maxMessages = subscription.maxMessages;
    entity.remainingMessages = subscription.remainingMessages;
    entity.price = subscription.price;
    entity.billingCycle = subscription.billingCycle;
    entity.autoRenew = subscription.autoRenew;
    entity.isActive = subscription.isActive;
    entity.startDate = subscription.startDate;
    entity.endDate = subscription.endDate;
    entity.renewalDate = subscription.renewalDate;
    entity.paymentStatus = subscription.paymentStatus;
    return entity;
  }
}
