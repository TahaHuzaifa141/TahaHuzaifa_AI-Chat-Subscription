import { Repository } from 'typeorm';
import { ChatMessage } from '@modules/chat/domain/entities/ChatMessage';
import { IChatRepository } from '@modules/chat/domain/repositories/IChatRepository';
import { ChatMessageEntity } from '@shared/infrastructure/database/entities/ChatMessageEntity';

export class TypeORMChatRepository implements IChatRepository {
  constructor(private readonly repository: Repository<ChatMessageEntity>) {}

  async save(message: ChatMessage): Promise<ChatMessage> {
    const entity = this.toEntity(message);
    const saved = await this.repository.save(entity);
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<ChatMessage | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByUserId(userId: string, limit?: number): Promise<ChatMessage[]> {
    const query = this.repository
      .createQueryBuilder('chat')
      .where('chat.user_id = :userId', { userId })
      .orderBy('chat.created_at', 'DESC');

    if (limit) {
      query.take(limit);
    }

    const entities = await query.getMany();
    return entities.map((e: ChatMessageEntity) => this.toDomain(e));
  }

  async countByUserId(userId: string): Promise<number> {
    return this.repository.count({ where: { userId } });
  }

  private toDomain(entity: ChatMessageEntity): ChatMessage {
    return new ChatMessage(
      entity.id,
      entity.userId,
      entity.question,
      entity.answer,
      entity.tokens,
      entity.createdAt,
    );
  }

  private toEntity(message: ChatMessage): ChatMessageEntity {
    const entity = new ChatMessageEntity();
    entity.id = message.id;
    entity.userId = message.userId;
    entity.question = message.question;
    entity.answer = message.answer;
    entity.tokens = message.tokens;
    entity.createdAt = message.createdAt;
    return entity;
  }
}
