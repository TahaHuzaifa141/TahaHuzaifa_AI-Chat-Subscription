export enum SubscriptionTier {
  BASIC = 'BASIC',
  PRO = 'PRO',
  ENTERPRISE = 'ENTERPRISE',
}

export const TIER_MESSAGE_LIMITS: Record<SubscriptionTier, number | null> = {
  [SubscriptionTier.BASIC]: 10,
  [SubscriptionTier.PRO]: 100,
  [SubscriptionTier.ENTERPRISE]: null, // Unlimited
};
