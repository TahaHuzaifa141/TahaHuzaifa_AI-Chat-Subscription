import { IsEnum, IsNumber, IsBoolean, IsUUID, IsNotEmpty, Min } from 'class-validator';
import { SubscriptionTier } from '@modules/subscriptions/domain/entities/SubscriptionTier';
import { BillingCycle } from '@modules/subscriptions/domain/entities/BillingCycle';

export class CreateSubscriptionDto {
  @IsUUID()
  @IsNotEmpty()
  userId!: string;

  @IsEnum(SubscriptionTier)
  tier!: SubscriptionTier;

  @IsNumber()
  @Min(0)
  price!: number;

  @IsEnum(BillingCycle)
  billingCycle!: BillingCycle;

  @IsBoolean()
  autoRenew!: boolean;
}
