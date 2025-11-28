import { Router } from 'express';
import { AdminController } from '../controllers/AdminController';

export const createAdminRoutes = (controller: AdminController): Router => {
  const router = Router();

  router.post('/reset-quota', controller.resetMonthlyQuota);
  router.post('/process-renewals', controller.processRenewals);

  return router;
};
