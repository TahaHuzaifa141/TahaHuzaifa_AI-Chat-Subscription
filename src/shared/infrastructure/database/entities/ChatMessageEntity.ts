import { Entity, PrimaryColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('chat_messages')
@Index(['userId', 'createdAt'])
export class ChatMessageEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column('text')
  question!: string;

  @Column('text')
  answer!: string;

  @Column('int')
  tokens!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
