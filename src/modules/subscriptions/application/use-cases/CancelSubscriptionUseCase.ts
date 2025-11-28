import { ISubscriptionRepository } from '@modules/subscriptions/domain/repositories/ISubscriptionRepository';
import { NotFoundError } from '@shared/domain/errors';

export class CancelSubscriptionUseCase {
  constructor(private readonly subscriptionRepository: ISubscriptionRepository) {}

  async execute(subscriptionId: string): Promise<void> {
    const subscription = await this.subscriptionRepository.findById(subscriptionId);

    if (!subscription) {
      throw new NotFoundError('Subscription', subscriptionId);
    }

    subscription.cancel();
    await this.subscriptionRepository.update(subscription);
  }
}
