import { randomUUID } from 'crypto';
import { IChatRepository } from '@modules/chat/domain/repositories/IChatRepository';
import { IUsageRepository } from '@modules/chat/domain/repositories/IUsageRepository';
import { ISubscriptionRepository } from '@modules/subscriptions/domain/repositories/ISubscriptionRepository';
import { IUserRepository } from '@shared/domain/repositories/IUserRepository';
import { ChatMessage } from '@modules/chat/domain/entities/ChatMessage';
import { MonthlyUsage } from '@modules/chat/domain/entities/MonthlyUsage';
import { SubscriptionTier } from '@modules/subscriptions/domain/entities/SubscriptionTier';
import { QuotaExceededError, NotFoundError } from '@shared/domain/errors';
import { IOpenAIService } from '@modules/chat/infrastructure/services/IOpenAIService';
import { MessageResponseDto } from '../dtos/MessageResponseDto';
import { config } from '@config/app.config';

export class SendMessageUseCase {
  constructor(
    private readonly chatRepository: IChatRepository,
    private readonly usageRepository: IUsageRepository,
    private readonly subscriptionRepository: ISubscriptionRepository,
    private readonly userRepository: IUserRepository,
    private readonly openAIService: IOpenAIService,
  ) {}

  async execute(userId: string, question: string): Promise<MessageResponseDto> {
    // 1. Validate user exists
    const userExists = await this.userRepository.existsById(userId);
    if (!userExists) {
      throw new NotFoundError('User', userId);
    }

    // 2. Check free quota
    let usage = await this.usageRepository.findByUserId(userId);
    if (!usage) {
      usage = new MonthlyUsage(randomUUID(), userId, 0, new Date());
      usage = await this.usageRepository.save(usage);
    }

    const hasFreeMessages = usage.hasFreeMessagesAvailable(config.chat.freeMessagesPerMonth);

    // 3. If no free messages, check active subscriptions
    let usedSubscription = null;
    if (!hasFreeMessages) {
      const activeSubscriptions = await this.subscriptionRepository.findActiveByUserId(userId);

      // Filter out Enterprise bundles first, try to use limited bundles
      const limitedBundles = activeSubscriptions.filter(
        (sub) => sub.tier !== SubscriptionTier.ENTERPRISE && sub.hasMessagesAvailable(),
      );

      const enterpriseBundles = activeSubscriptions.filter(
        (sub) => sub.tier === SubscriptionTier.ENTERPRISE,
      );

      // Try limited bundles first (ordered by highest remaining messages)
      if (limitedBundles.length > 0) {
        usedSubscription = limitedBundles[0];
      } else if (enterpriseBundles.length > 0) {
        usedSubscription = enterpriseBundles[0];
      }

      if (!usedSubscription) {
        throw new QuotaExceededError(
          'You have exceeded your free message quota. Please purchase a subscription to continue.',
        );
      }
    }

    // 4. Call OpenAI service (mocked)
    const { answer, tokens } = await this.openAIService.generateResponse(question);

    // 5. Save chat message
    const messageId = randomUUID();
    const chatMessage = new ChatMessage(messageId, userId, question, answer, tokens, new Date());
    await this.chatRepository.save(chatMessage);

    // 6. Deduct usage
    if (usedSubscription) {
      usedSubscription.deductMessage();
      await this.subscriptionRepository.update(usedSubscription);
    } else {
      usage.incrementFreeUsage();
      await this.usageRepository.save(usage);
    }

    return new MessageResponseDto(
      chatMessage.id,
      chatMessage.question,
      chatMessage.answer,
      chatMessage.tokens,
      chatMessage.createdAt,
    );
  }
}
