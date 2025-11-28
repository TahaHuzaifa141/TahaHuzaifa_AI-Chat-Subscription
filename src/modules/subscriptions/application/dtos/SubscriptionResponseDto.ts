export class SubscriptionResponseDto {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly tier: string,
    public readonly maxMessages: number | null,
    public readonly remainingMessages: number | null,
    public readonly price: number,
    public readonly billingCycle: string,
    public readonly autoRenew: boolean,
    public readonly isActive: boolean,
    public readonly startDate: Date,
    public readonly endDate: Date,
    public readonly renewalDate: Date,
    public readonly paymentStatus: string,
  ) {}
}
