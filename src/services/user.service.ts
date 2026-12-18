import { AppError } from '../errors/app-error';
import {
  ICreateUserDTO,
  IUpdateUserDTO,
  IUser,
  IUserRepository,
  IUserService
} from '../interfaces/user.interface';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class UserService implements IUserService {
  constructor(private readonly userRepository: IUserRepository) {}

  private validateId(id: string): void {
    if (!UUID_REGEX.test(id)) {
      throw new AppError('ID de usuário inválido', 400);
    }
  }

  async createUser(data: ICreateUserDTO): Promise<IUser> {
    if (!data.name || !data.email) {
      throw new AppError('Nome e e-mail são obrigatórios', 400);
    }

    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new AppError('Já existe um usuário cadastrado com este e-mail', 409);
    }

    return this.userRepository.create(data);
  }

  async listUsers(): Promise<IUser[]> {
    return this.userRepository.findAll();
  }

  async getUserById(id: string): Promise<IUser> {
    this.validateId(id);

    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new AppError('Usuário não encontrado', 404);
    }

    return user;
  }

  async updateUser(id: string, data: IUpdateUserDTO): Promise<IUser> {
    this.validateId(id);

    if (!data.name && !data.email) {
      throw new AppError('Informe ao menos um campo para atualização', 400);
    }

    if (data.email) {
      const userWithSameEmail = await this.userRepository.findByEmail(data.email);
      if (userWithSameEmail && userWithSameEmail.id !== id) {
        throw new AppError('Já existe um usuário cadastrado com este e-mail', 409);
      }
    }

    const updatedUser = await this.userRepository.update(id, data);
    if (!updatedUser) {
      throw new AppError('Usuário não encontrado', 404);
    }

    return updatedUser;
  }

  async deleteUser(id: string): Promise<void> {
    this.validateId(id);

    const deleted = await this.userRepository.softDelete(id);
    if (!deleted) {
      throw new AppError('Usuário não encontrado', 404);
    }
  }
}
