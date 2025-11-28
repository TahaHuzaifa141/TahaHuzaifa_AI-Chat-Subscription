import { AppDataSource } from '@config/database';
import { UserEntity } from '@shared/infrastructure/database/entities/UserEntity';
import { ChatMessageEntity } from '@shared/infrastructure/database/entities/ChatMessageEntity';
import { MonthlyUsageEntity } from '@shared/infrastructure/database/entities/MonthlyUsageEntity';
import { SubscriptionBundleEntity } from '@shared/infrastructure/database/entities/SubscriptionBundleEntity';
import { TypeORMUserRepository } from '@shared/infrastructure/database/repositories/TypeORMUserRepository';
import { TypeORMChatRepository } from '@modules/chat/infrastructure/repositories/TypeORMChatRepository';
import { TypeORMUsageRepository } from '@modules/chat/infrastructure/repositories/TypeORMUsageRepository';
import { TypeORMSubscriptionRepository } from '@modules/subscriptions/infrastructure/repositories/TypeORMSubscriptionRepository';
import { MockedOpenAIService } from '@modules/chat/infrastructure/services/MockedOpenAIService';
import { SendMessageUseCase } from '@modules/chat/application/use-cases/SendMessageUseCase';
import { ResetMonthlyQuotaUseCase } from '@modules/chat/application/use-cases/ResetMonthlyQuotaUseCase';
import { CreateSubscriptionUseCase } from '@modules/subscriptions/application/use-cases/CreateSubscriptionUseCase';
import { CancelSubscriptionUseCase } from '@modules/subscriptions/application/use-cases/CancelSubscriptionUseCase';
import { GetSubscriptionsUseCase } from '@modules/subscriptions/application/use-cases/GetSubscriptionsUseCase';
import { ProcessRenewalUseCase } from '@modules/subscriptions/application/use-cases/ProcessRenewalUseCase';
import { ChatController } from '@modules/chat/presentation/controllers/ChatController';
import { SubscriptionController } from '@modules/subscriptions/presentation/controllers/SubscriptionController';
import { AdminController } from '@shared/presentation/controllers/AdminController';
import { UserController } from '@shared/presentation/controllers/UserController';

export class DIContainer {
  // Repositories
  public readonly userRepository: TypeORMUserRepository;
  public readonly chatRepository: TypeORMChatRepository;
  public readonly usageRepository: TypeORMUsageRepository;
  public readonly subscriptionRepository: TypeORMSubscriptionRepository;

  // Services
  public readonly openAIService: MockedOpenAIService;

  // Use Cases
  public readonly sendMessageUseCase: SendMessageUseCase;
  public readonly resetMonthlyQuotaUseCase: ResetMonthlyQuotaUseCase;
  public readonly createSubscriptionUseCase: CreateSubscriptionUseCase;
  public readonly cancelSubscriptionUseCase: CancelSubscriptionUseCase;
  public readonly getSubscriptionsUseCase: GetSubscriptionsUseCase;
  public readonly processRenewalUseCase: ProcessRenewalUseCase;

  // Controllers
  public readonly chatController: ChatController;
  public readonly subscriptionController: SubscriptionController;
  public readonly adminController: AdminController;
  public readonly userController: UserController;

  constructor() {
    // Initialize Repositories
    this.userRepository = new TypeORMUserRepository(AppDataSource.getRepository(UserEntity));
    this.chatRepository = new TypeORMChatRepository(AppDataSource.getRepository(ChatMessageEntity));
    this.usageRepository = new TypeORMUsageRepository(
      AppDataSource.getRepository(MonthlyUsageEntity),
    );
    this.subscriptionRepository = new TypeORMSubscriptionRepository(
      AppDataSource.getRepository(SubscriptionBundleEntity),
    );

    // Initialize Services
    this.openAIService = new MockedOpenAIService();

    // Initialize Use Cases
    this.sendMessageUseCase = new SendMessageUseCase(
      this.chatRepository,
      this.usageRepository,
      this.subscriptionRepository,
      this.userRepository,
      this.openAIService,
    );

    this.resetMonthlyQuotaUseCase = new ResetMonthlyQuotaUseCase(this.usageRepository);

    this.createSubscriptionUseCase = new CreateSubscriptionUseCase(
      this.subscriptionRepository,
      this.userRepository,
    );

    this.cancelSubscriptionUseCase = new CancelSubscriptionUseCase(this.subscriptionRepository);

    this.getSubscriptionsUseCase = new GetSubscriptionsUseCase(this.subscriptionRepository);

    this.processRenewalUseCase = new ProcessRenewalUseCase(this.subscriptionRepository);

    // Initialize Controllers
    this.chatController = new ChatController(this.sendMessageUseCase);

    this.subscriptionController = new SubscriptionController(
      this.createSubscriptionUseCase,
      this.cancelSubscriptionUseCase,
      this.getSubscriptionsUseCase,
    );

    this.adminController = new AdminController(
      this.resetMonthlyQuotaUseCase,
      this.processRenewalUseCase,
    );

    this.userController = new UserController(this.userRepository);
  }
}
