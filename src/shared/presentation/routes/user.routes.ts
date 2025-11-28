import { Router } from 'express';
import { UserController } from '../controllers/UserController';

export function createUserRoutes(userController: UserController): Router {
  const router = Router();

  router.get('/', (req, res) => userController.getAllUsers(req, res));
  router.post('/', (req, res) => userController.createUser(req, res));

  return router;
}
