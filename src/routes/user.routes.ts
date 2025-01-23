import { Router } from 'express';
import { UserController } from '../controllers/user.controller';

const router = Router();
const userController = new UserController();

router.post('/', (req, res) => userController.createUser(req, res));

export { router as userRoutes };
