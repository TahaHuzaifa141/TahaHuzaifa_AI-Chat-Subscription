import { Router } from 'express';
import { ChatController } from '../controllers/ChatController';

export const createChatRoutes = (controller: ChatController): Router => {
  const router = Router();

  router.post('/messages', controller.sendMessage);

  return router;
};
