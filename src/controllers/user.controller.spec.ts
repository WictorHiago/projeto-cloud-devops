import { Request, Response } from 'express';
import { AppError } from '../errors/app-error';
import { IUser, IUserService } from '../interfaces/user.interface';
import { UserController } from './user.controller';

describe('UserController', () => {
  let userController: UserController;
  let mockUserService: jest.Mocked<IUserService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  const validUuid = '550e8400-e29b-41d4-a716-446655440000';
  const mockUser: IUser = {
    id: validUuid,
    name: 'John Doe',
    email: 'john@example.com',
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    deletedAt: null
  };

  beforeEach(() => {
    mockUserService = {
      createUser: jest.fn(),
      listUsers: jest.fn(),
      getUserById: jest.fn(),
      updateUser: jest.fn(),
      deleteUser: jest.fn()
    };

    mockRequest = {
      params: { id: validUuid },
      body: { name: 'John Doe', email: 'john@example.com' }
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    userController = new UserController(mockUserService);
  });

  describe('createUser', () => {
    it('deve retornar status 201 e o usuário criado', async () => {
      mockUserService.createUser.mockResolvedValue(mockUser);

      await userController.createUser(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(mockUser);
    });

    it('deve retornar status do AppError quando ocorrer erro de validação', async () => {
      mockUserService.createUser.mockRejectedValue(new AppError('E-mail duplicado', 409));

      await userController.createUser(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(409);
      expect(mockResponse.json).toHaveBeenCalledWith({ message: 'E-mail duplicado' });
    });

    it('deve retornar status 500 quando ocorrer um erro inesperado', async () => {
      const error = new Error('Erro inesperado');
      mockUserService.createUser.mockRejectedValue(error);

      await userController.createUser(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Erro ao criar usuário',
        error
      });
    });
  });

  describe('listUsers', () => {
    it('deve retornar status 200 e a lista de usuários', async () => {
      mockUserService.listUsers.mockResolvedValue([mockUser]);

      await userController.listUsers(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith([mockUser]);
    });

    it('deve retornar status 500 em erro inesperado ao listar', async () => {
      const error = new Error('DB error');
      mockUserService.listUsers.mockRejectedValue(error);

      await userController.listUsers(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getUserById', () => {
    it('deve retornar status 200 e o usuário encontrado', async () => {
      mockUserService.getUserById.mockResolvedValue(mockUser);

      await userController.getUserById(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(mockUser);
    });

    it('deve retornar status 404 quando não encontrado', async () => {
      mockUserService.getUserById.mockRejectedValue(new AppError('Usuário não encontrado', 404));

      await userController.getUserById(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Usuário não encontrado' });
    });
  });

  describe('updateUser', () => {
    it('deve retornar status 200 e o usuário atualizado', async () => {
      const updated = { ...mockUser, name: 'Jane Doe' };
      mockUserService.updateUser.mockResolvedValue(updated);

      await userController.updateUser(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(updated);
    });

    it('deve retornar status 500 em erro inesperado ao atualizar', async () => {
      const error = new Error('DB error');
      mockUserService.updateUser.mockRejectedValue(error);

      await userController.updateUser(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
    });
  });

  describe('deleteUser', () => {
    it('deve retornar status 200 ao realizar soft delete', async () => {
      mockUserService.deleteUser.mockResolvedValue();

      await userController.deleteUser(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Usuário removido com sucesso' });
    });

    it('deve retornar status 404 quando usuário não existir', async () => {
      mockUserService.deleteUser.mockRejectedValue(new AppError('Usuário não encontrado', 404));

      await userController.deleteUser(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
    });
  });
});
