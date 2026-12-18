import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import {
  ICreateUserDTO,
  IUpdateUserDTO,
  IUser,
  IUserRepository
} from '../interfaces/user.interface';

export class TypeOrmUserRepository implements IUserRepository {
  constructor(private readonly repository: Repository<User>) {}

  async create(data: ICreateUserDTO): Promise<IUser> {
    const user = this.repository.create(data);
    return this.repository.save(user);
  }

  async findAll(): Promise<IUser[]> {
    return this.repository.find({
      order: { createdAt: 'DESC' }
    });
  }

  async findById(id: string): Promise<IUser | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return this.repository.findOne({ where: { email } });
  }

  async update(id: string, data: IUpdateUserDTO): Promise<IUser | null> {
    const user = await this.findById(id);
    if (!user) {
      return null;
    }

    const updatedUser = this.repository.merge(user as User, data);
    return this.repository.save(updatedUser);
  }

  async softDelete(id: string): Promise<boolean> {
    const result = await this.repository.softDelete(id);
    return Boolean(result.affected && result.affected > 0);
  }
}
