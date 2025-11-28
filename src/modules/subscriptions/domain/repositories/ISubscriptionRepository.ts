import { SubscriptionBundle } from '../entities/SubscriptionBundle';

export interface ISubscriptionRepository {
  save(subscription: SubscriptionBundle): Promise<SubscriptionBundle>;
  findById(id: string): Promise<SubscriptionBundle | null>;
  findByUserId(userId: string): Promise<SubscriptionBundle[]>;
  findActiveByUserId(userId: string): Promise<SubscriptionBundle[]>;
  findSubscriptionsForRenewal(): Promise<SubscriptionBundle[]>;
  update(subscription: SubscriptionBundle): Promise<SubscriptionBundle>;
  delete(id: string): Promise<void>;
}
