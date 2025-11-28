import { BillingCycle } from './BillingCycle';
import { SubscriptionTier, TIER_MESSAGE_LIMITS } from './SubscriptionTier';

export enum PaymentStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export class SubscriptionBundle {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly tier: SubscriptionTier,
    public readonly maxMessages: number | null,
    public remainingMessages: number | null,
    public readonly price: number,
    public readonly billingCycle: BillingCycle,
    public autoRenew: boolean,
    public isActive: boolean,
    public readonly startDate: Date,
    public endDate: Date,
    public renewalDate: Date,
    public paymentStatus: PaymentStatus,
  ) {}

  public static create(
    id: string,
    userId: string,
    tier: SubscriptionTier,
    price: number,
    billingCycle: BillingCycle,
    autoRenew: boolean,
    startDate: Date,
  ): SubscriptionBundle {
    const maxMessages = TIER_MESSAGE_LIMITS[tier];
    const remainingMessages = maxMessages;
    const endDate = this.calculateEndDate(startDate, billingCycle);
    const renewalDate = new Date(endDate);

    return new SubscriptionBundle(
      id,
      userId,
      tier,
      maxMessages,
      remainingMessages,
      price,
      billingCycle,
      autoRenew,
      true,
      startDate,
      endDate,
      renewalDate,
      PaymentStatus.SUCCESS,
    );
  }

  public deductMessage(): boolean {
    // Enterprise has unlimited messages
    if (this.tier === SubscriptionTier.ENTERPRISE) {
      return true;
    }

    if (this.remainingMessages === null || this.remainingMessages <= 0) {
      return false;
    }

    this.remainingMessages--;
    return true;
  }

  public hasMessagesAvailable(): boolean {
    if (this.tier === SubscriptionTier.ENTERPRISE) {
      return true;
    }

    return this.remainingMessages !== null && this.remainingMessages > 0;
  }

  public cancel(): void {
    this.autoRenew = false;
  }

  public renew(): void {
    const newStartDate = this.renewalDate;
    const newEndDate = SubscriptionBundle.calculateEndDate(newStartDate, this.billingCycle);

    this.endDate = newEndDate;
    this.renewalDate = new Date(newEndDate);
    this.remainingMessages = this.maxMessages;
    this.paymentStatus = PaymentStatus.SUCCESS;
    this.isActive = true;
  }

  public markPaymentFailed(): void {
    this.paymentStatus = PaymentStatus.FAILED;
    this.isActive = false;
  }

  public isExpired(): boolean {
    return new Date() > this.endDate;
  }

  public shouldRenew(): boolean {
    return this.autoRenew && new Date() >= this.renewalDate && this.isActive;
  }

  private static calculateEndDate(startDate: Date, billingCycle: BillingCycle): Date {
    const endDate = new Date(startDate);

    if (billingCycle === BillingCycle.MONTHLY) {
      endDate.setMonth(endDate.getMonth() + 1);
    } else if (billingCycle === BillingCycle.YEARLY) {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    return endDate;
  }
}
