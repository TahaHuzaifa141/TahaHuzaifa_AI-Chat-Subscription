import { randomUUID } from 'crypto';
import { ISubscriptionRepository } from '@modules/subscriptions/domain/repositories/ISubscriptionRepository';
import { IUserRepository } from '@shared/domain/repositories/IUserRepository';
import { SubscriptionBundle } from '@modules/subscriptions/domain/entities/SubscriptionBundle';
import { SubscriptionTier } from '@modules/subscriptions/domain/entities/SubscriptionTier';
import { BillingCycle } from '@modules/subscriptions/domain/entities/BillingCycle';
import { NotFoundError } from '@shared/domain/errors';
import { SubscriptionResponseDto } from '../dtos/SubscriptionResponseDto';

export class CreateSubscriptionUseCase {
  constructor(
    private readonly subscriptionRepository: ISubscriptionRepository,
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(
    userId: string,
    tier: SubscriptionTier,
    price: number,
    billingCycle: BillingCycle,
    autoRenew: boolean,
  ): Promise<SubscriptionResponseDto> {
    // Validate user exists
    const userExists = await this.userRepository.existsById(userId);
    if (!userExists) {
      throw new NotFoundError('User', userId);
    }

    // Create subscription
    const id = randomUUID();
    const startDate = new Date();
    const subscription = SubscriptionBundle.create(
      id,
      userId,
      tier,
      price,
      billingCycle,
      autoRenew,
      startDate,
    );

    const saved = await this.subscriptionRepository.save(subscription);

    return new SubscriptionResponseDto(
      saved.id,
      saved.userId,
      saved.tier,
      saved.maxMessages,
      saved.remainingMessages,
      saved.price,
      saved.billingCycle,
      saved.autoRenew,
      saved.isActive,
      saved.startDate,
      saved.endDate,
      saved.renewalDate,
      saved.paymentStatus,
    );
  }
}
