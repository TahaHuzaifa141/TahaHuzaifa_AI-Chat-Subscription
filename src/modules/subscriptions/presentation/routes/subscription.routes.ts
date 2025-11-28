import { Router } from 'express';
import { SubscriptionController } from '../controllers/SubscriptionController';

export const createSubscriptionRoutes = (controller: SubscriptionController): Router => {
  const router = Router();

  router.post('/', controller.create);
  router.get('/', controller.getAll);
  router.patch('/:id/cancel', controller.cancel);

  return router;
};
