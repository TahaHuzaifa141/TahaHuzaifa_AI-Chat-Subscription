import { ISubscriptionRepository } from '@modules/subscriptions/domain/repositories/ISubscriptionRepository';
import { SubscriptionResponseDto } from '../dtos/SubscriptionResponseDto';

export class GetSubscriptionsUseCase {
  constructor(private readonly subscriptionRepository: ISubscriptionRepository) {}

  async execute(userId: string): Promise<SubscriptionResponseDto[]> {
    const subscriptions = await this.subscriptionRepository.findByUserId(userId);

    return subscriptions.map(
      (sub) =>
        new SubscriptionResponseDto(
          sub.id,
          sub.userId,
          sub.tier,
          sub.maxMessages,
          sub.remainingMessages,
          sub.price,
          sub.billingCycle,
          sub.autoRenew,
          sub.isActive,
          sub.startDate,
          sub.endDate,
          sub.renewalDate,
          sub.paymentStatus,
        ),
    );
  }
}
