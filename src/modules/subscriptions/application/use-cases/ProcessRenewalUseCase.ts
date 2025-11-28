import { ISubscriptionRepository } from '@modules/subscriptions/domain/repositories/ISubscriptionRepository';

export class ProcessRenewalUseCase {
  constructor(private readonly subscriptionRepository: ISubscriptionRepository) {}

  async execute(): Promise<{ renewed: number; failed: number }> {
    const subscriptionsForRenewal = await this.subscriptionRepository.findSubscriptionsForRenewal();

    let renewed = 0;
    let failed = 0;

    for (const subscription of subscriptionsForRenewal) {
      if (subscription.shouldRenew()) {
        // Simulate payment processing with 20% failure rate
        const paymentSuccessful = Math.random() > 0.2;

        if (paymentSuccessful) {
          subscription.renew();
          await this.subscriptionRepository.update(subscription);
          renewed++;
        } else {
          subscription.markPaymentFailed();
          await this.subscriptionRepository.update(subscription);
          failed++;
        }
      }
    }

    return { renewed, failed };
  }
}
