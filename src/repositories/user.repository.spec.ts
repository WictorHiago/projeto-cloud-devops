import { Repository, UpdateResult } from 'typeorm';
import { User } from '../entities/user.entity';
import { TypeOrmUserRepository } from './user.repository';

describe('TypeOrmUserRepository', () => {
  let repositoryMock: jest.Mocked<Repository<User>>;
  let userRepository: TypeOrmUserRepository;

  const mockUser: User = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'John Doe',
    email: 'john@example.com',
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    deletedAt: null
  };

  beforeEach(() => {
    repositoryMock = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      merge: jest.fn(),
      softDelete: jest.fn()
    } as unknown as jest.Mocked<Repository<User>>;

    userRepository = new TypeOrmUserRepository(repositoryMock);
  });

  it('deve criar e salvar um usuário', async () => {
    repositoryMock.create.mockReturnValue(mockUser);
    repositoryMock.save.mockResolvedValue(mockUser);

    const result = await userRepository.create({
      name: 'John Doe',
      email: 'john@example.com'
    });

    expect(repositoryMock.create).toHaveBeenCalledWith({
      name: 'John Doe',
      email: 'john@example.com'
    });
    expect(repositoryMock.save).toHaveBeenCalledWith(mockUser);
    expect(result).toEqual(mockUser);
  });

  it('deve listar todos os usuários ordenados por criação', async () => {
    repositoryMock.find.mockResolvedValue([mockUser]);

    const result = await userRepository.findAll();

    expect(repositoryMock.find).toHaveBeenCalledWith({ order: { createdAt: 'DESC' } });
    expect(result).toEqual([mockUser]);
  });

  it('deve buscar usuário por ID', async () => {
    repositoryMock.findOne.mockResolvedValue(mockUser);

    const result = await userRepository.findById(mockUser.id);

    expect(repositoryMock.findOne).toHaveBeenCalledWith({ where: { id: mockUser.id } });
    expect(result).toEqual(mockUser);
  });

  it('deve buscar usuário por e-mail', async () => {
    repositoryMock.findOne.mockResolvedValue(mockUser);

    const result = await userRepository.findByEmail(mockUser.email);

    expect(repositoryMock.findOne).toHaveBeenCalledWith({ where: { email: mockUser.email } });
    expect(result).toEqual(mockUser);
  });

  it('deve atualizar um usuário existente', async () => {
    const updatedUser = { ...mockUser, name: 'Jane Doe' };
    repositoryMock.findOne.mockResolvedValue(mockUser);
    repositoryMock.merge.mockReturnValue(updatedUser);
    repositoryMock.save.mockResolvedValue(updatedUser);

    const result = await userRepository.update(mockUser.id, { name: 'Jane Doe' });

    expect(repositoryMock.merge).toHaveBeenCalledWith(mockUser, { name: 'Jane Doe' });
    expect(repositoryMock.save).toHaveBeenCalledWith(updatedUser);
    expect(result).toEqual(updatedUser);
  });

  it('deve retornar null ao tentar atualizar usuário inexistente', async () => {
    repositoryMock.findOne.mockResolvedValue(null);

    const result = await userRepository.update(mockUser.id, { name: 'Jane Doe' });

    expect(result).toBeNull();
  });

  it('deve retornar true ao realizar softDelete de usuário existente', async () => {
    repositoryMock.softDelete.mockResolvedValue({ affected: 1 } as UpdateResult);

    const result = await userRepository.softDelete(mockUser.id);

    expect(repositoryMock.softDelete).toHaveBeenCalledWith(mockUser.id);
    expect(result).toBe(true);
  });

  it('deve retornar false quando softDelete não afetar registros', async () => {
    repositoryMock.softDelete.mockResolvedValue({ affected: 0 } as UpdateResult);

    const result = await userRepository.softDelete(mockUser.id);

    expect(result).toBe(false);
  });
});
