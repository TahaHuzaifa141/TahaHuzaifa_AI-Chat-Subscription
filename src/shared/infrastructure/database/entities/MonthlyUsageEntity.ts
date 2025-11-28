import { Entity, PrimaryColumn, Column, Index } from 'typeorm';

@Entity('monthly_usage')
@Index(['userId'], { unique: true })
export class MonthlyUsageEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId!: string;

  @Column({ name: 'free_messages_used', type: 'int', default: 0 })
  freeMessagesUsed!: number;

  @Column({ name: 'last_reset_date', type: 'timestamp' })
  lastResetDate!: Date;
}
