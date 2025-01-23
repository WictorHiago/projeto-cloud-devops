import { Request, Response } from 'express';
import { UserController } from './user.controller';
import { UserService } from '../services/user.service';

// Mock do UserService
const mockCreateUser = jest.fn();
jest.mock('../services/user.service', () => {
  return {
    UserService: jest.fn().mockImplementation(() => ({
      createUser: mockCreateUser
    }))
  };
});

describe('UserController', () => {
  let userController: UserController;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    // Limpa todos os mocks antes de cada teste
    jest.clearAllMocks();
    
    mockRequest = {
      body: {
        name: 'John Doe',
        email: 'john@example.com'
      }
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    userController = new UserController();
  });

  describe('createUser', () => {
    it('deve retornar status 201 e o usuário criado', async () => {
      const mockUser = {
        id: '123',
        name: 'John Doe',
        email: 'john@example.com'
      };

      // Configura o mock para retornar o usuário
      mockCreateUser.mockResolvedValue(mockUser);

      await userController.createUser(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(mockUser);
    });

    it('deve retornar status 500 quando ocorrer um erro', async () => {
      const error = new Error('Erro ao criar usuário');
      
      // Configura o mock para lançar um erro
      mockCreateUser.mockRejectedValue(error);

      await userController.createUser(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Erro ao criar usuário',
        error
      });
    });
  });
});
