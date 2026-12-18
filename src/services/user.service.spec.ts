import { AppError } from '../errors/app-error';
import { IUser, IUserRepository } from '../interfaces/user.interface';
import { UserService } from './user.service';

describe('UserService', () => {
  let userService: UserService;
  let mockUserRepository: jest.Mocked<IUserRepository>;

  const validUuid = '550e8400-e29b-41d4-a716-446655440000';
  const baseUser: IUser = {
    id: validUuid,
    name: 'John Doe',
    email: 'john@example.com',
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    deletedAt: null
  };

  beforeEach(() => {
    mockUserRepository = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn()
    };
    userService = new UserService(mockUserRepository);
  });

  describe('createUser', () => {
    it('deve criar um novo usuário com sucesso', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue(baseUser);

      const newUser = await userService.createUser({
        name: 'John Doe',
        email: 'john@example.com'
      });

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('john@example.com');
      expect(mockUserRepository.create).toHaveBeenCalledWith({
        name: 'John Doe',
        email: 'john@example.com'
      });
      expect(newUser).toEqual(baseUser);
    });

    it('deve lançar erro 400 se nome ou e-mail não forem informados', async () => {
      await expect(userService.createUser({ name: '', email: '' })).rejects.toEqual(
        new AppError('Nome e e-mail são obrigatórios', 400)
      );
    });

    it('deve lançar erro 409 se já existir usuário com o mesmo e-mail', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(baseUser);

      await expect(
        userService.createUser({ name: 'John Doe', email: 'john@example.com' })
      ).rejects.toEqual(new AppError('Já existe um usuário cadastrado com este e-mail', 409));
    });
  });

  describe('listUsers', () => {
    it('deve retornar a lista de usuários', async () => {
      mockUserRepository.findAll.mockResolvedValue([baseUser]);

      const users = await userService.listUsers();

      expect(mockUserRepository.findAll).toHaveBeenCalled();
      expect(users).toEqual([baseUser]);
    });
  });

  describe('getUserById', () => {
    it('deve retornar um usuário pelo ID', async () => {
      mockUserRepository.findById.mockResolvedValue(baseUser);

      const user = await userService.getUserById(validUuid);

      expect(mockUserRepository.findById).toHaveBeenCalledWith(validUuid);
      expect(user).toEqual(baseUser);
    });

    it('deve lançar erro 400 para ID inválido', async () => {
      await expect(userService.getUserById('id-invalido')).rejects.toEqual(
        new AppError('ID de usuário inválido', 400)
      );
    });

    it('deve lançar erro 404 quando usuário não existir', async () => {
      mockUserRepository.findById.mockResolvedValue(null);

      await expect(userService.getUserById(validUuid)).rejects.toEqual(
        new AppError('Usuário não encontrado', 404)
      );
    });
  });

  describe('updateUser', () => {
    it('deve atualizar um usuário com sucesso', async () => {
      const updatedUser = { ...baseUser, name: 'Jane Doe' };
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.update.mockResolvedValue(updatedUser);

      const result = await userService.updateUser(validUuid, { name: 'Jane Doe' });

      expect(mockUserRepository.update).toHaveBeenCalledWith(validUuid, { name: 'Jane Doe' });
      expect(result).toEqual(updatedUser);
    });

    it('deve lançar erro 400 quando nenhum campo for enviado', async () => {
      await expect(userService.updateUser(validUuid, {})).rejects.toEqual(
        new AppError('Informe ao menos um campo para atualização', 400)
      );
    });

    it('deve lançar erro 409 se o novo e-mail pertencer a outro usuário', async () => {
      mockUserRepository.findByEmail.mockResolvedValue({
        ...baseUser,
        id: '660e8400-e29b-41d4-a716-446655440001'
      });

      await expect(
        userService.updateUser(validUuid, { email: 'john@example.com' })
      ).rejects.toEqual(new AppError('Já existe um usuário cadastrado com este e-mail', 409));
    });

    it('deve lançar erro 404 quando usuário não existir para atualização', async () => {
      mockUserRepository.update.mockResolvedValue(null);

      await expect(userService.updateUser(validUuid, { name: 'Jane' })).rejects.toEqual(
        new AppError('Usuário não encontrado', 404)
      );
    });
  });

  describe('deleteUser', () => {
    it('deve realizar soft delete de um usuário com sucesso', async () => {
      mockUserRepository.softDelete.mockResolvedValue(true);

      await expect(userService.deleteUser(validUuid)).resolves.toBeUndefined();
      expect(mockUserRepository.softDelete).toHaveBeenCalledWith(validUuid);
    });

    it('deve lançar erro 404 quando usuário não existir para remoção', async () => {
      mockUserRepository.softDelete.mockResolvedValue(false);

      await expect(userService.deleteUser(validUuid)).rejects.toEqual(
        new AppError('Usuário não encontrado', 404)
      );
    });
  });
});
