import { Entity, PrimaryColumn, Column, Index } from 'typeorm';

@Entity('subscription_bundles')
@Index(['userId', 'isActive'])
@Index(['renewalDate'])
export class SubscriptionBundleEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar', length: 20 })
  tier!: string;

  @Column({ name: 'max_messages', type: 'int', nullable: true })
  maxMessages!: number | null;

  @Column({ name: 'remaining_messages', type: 'int', nullable: true })
  remainingMessages!: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: number;

  @Column({ name: 'billing_cycle', type: 'varchar', length: 20 })
  billingCycle!: string;

  @Column({ name: 'auto_renew', type: 'boolean', default: true })
  autoRenew!: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'start_date', type: 'timestamp' })
  startDate!: Date;

  @Column({ name: 'end_date', type: 'timestamp' })
  endDate!: Date;

  @Column({ name: 'renewal_date', type: 'timestamp' })
  renewalDate!: Date;

  @Column({ name: 'payment_status', type: 'varchar', length: 20 })
  paymentStatus!: string;
}
