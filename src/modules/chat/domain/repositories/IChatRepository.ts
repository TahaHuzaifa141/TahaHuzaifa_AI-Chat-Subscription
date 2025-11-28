import { ChatMessage } from '../entities/ChatMessage';

export interface IChatRepository {
  save(message: ChatMessage): Promise<ChatMessage>;
  findById(id: string): Promise<ChatMessage | null>;
  findByUserId(userId: string, limit?: number): Promise<ChatMessage[]>;
  countByUserId(userId: string): Promise<number>;
}
