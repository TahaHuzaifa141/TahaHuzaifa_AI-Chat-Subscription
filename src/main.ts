import 'reflect-metadata';
import 'express-async-errors';
import express, { Express } from 'express';
import * as cron from 'node-cron';
import { config } from './config/app.config';
import { initializeDatabase } from './config/database';
import { DIContainer } from './shared/infrastructure/di-container/DIContainer';
import { createChatRoutes } from './modules/chat/presentation/routes/chat.routes';
import { createSubscriptionRoutes } from './modules/subscriptions/presentation/routes/subscription.routes';
import { createAdminRoutes } from './shared/presentation/routes/admin.routes';
import { createUserRoutes } from './shared/presentation/routes/user.routes';
import { errorHandler } from './shared/presentation/middleware/errorHandler';

async function bootstrap() {
  // Initialize database
  await initializeDatabase();

  // Initialize DI Container
  const container = new DIContainer();

  // Create Express app
  const app: Express = express();

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Serve static files (HTML interface)
  app.use(express.static('public'));

  // Routes
  app.use('/api/users', createUserRoutes(container.userController));
  app.use('/api/chat', createChatRoutes(container.chatController));
  app.use('/api/subscriptions', createSubscriptionRoutes(container.subscriptionController));
  app.use('/api/admin', createAdminRoutes(container.adminController));

  // Health check
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Error handler (must be last)
  app.use(errorHandler);

  // Setup cron jobs
  setupCronJobs(container);

  // Start server
  const port = config.node.port;
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`🚀 Server running on port ${port}`);
    // eslint-disable-next-line no-console
    console.log(`📊 Environment: ${config.node.env}`);
    // eslint-disable-next-line no-console
    console.log(`🏥 Health check: http://localhost:${port}/health`);
  });
}

function setupCronJobs(container: DIContainer) {
  // Monthly quota reset (runs at midnight on the 1st of each month)
  cron.schedule(config.cron.monthlyResetCron, async () => {
    // eslint-disable-next-line no-console
    console.log('🔄 Running monthly quota reset...');
    try {
      const count = await container.resetMonthlyQuotaUseCase.execute();
      // eslint-disable-next-line no-console
      console.log(`✅ Reset ${count} user quotas`);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('❌ Monthly quota reset failed:', error);
    }
  });

  // Daily renewal processing (runs at 1 AM every day)
  cron.schedule(config.cron.dailyRenewalCron, async () => {
    // eslint-disable-next-line no-console
    console.log('🔄 Running subscription renewal processing...');
    try {
      const result = await container.processRenewalUseCase.execute();
      // eslint-disable-next-line no-console
      console.log(`✅ Renewed: ${result.renewed}, Failed: ${result.failed}`);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('❌ Renewal processing failed:', error);
    }
  });

  // eslint-disable-next-line no-console
  console.log('⏰ Cron jobs scheduled');
}

// Start the application
bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('💥 Failed to start application:', error);
  process.exit(1);
});
