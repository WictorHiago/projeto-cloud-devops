import { Router } from 'express';
import { AppDataSource } from '../database/data-source';
import { User } from '../entities/user.entity';
import { TypeOrmUserRepository } from '../repositories/user.repository';
import { UserService } from '../services/user.service';
import { UserController } from '../controllers/user.controller';

export function createUserRoutes(controller?: UserController): Router {
  const router = Router();

  const userController =
    controller ??
    new UserController(
      new UserService(new TypeOrmUserRepository(AppDataSource.getRepository(User)))
    );

  router.post('/', (req, res) => userController.createUser(req, res));
  router.get('/', (req, res) => userController.listUsers(req, res));
  router.get('/:id', (req, res) => userController.getUserById(req, res));
  router.put('/:id', (req, res) => userController.updateUser(req, res));
  router.patch('/:id', (req, res) => userController.updateUser(req, res));
  router.delete('/:id', (req, res) => userController.deleteUser(req, res));

  return router;
}
