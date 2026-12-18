export interface IUser {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

export interface ICreateUserDTO {
  name: string;
  email: string;
}

export interface IUpdateUserDTO {
  name?: string;
  email?: string;
}

export interface IUserRepository {
  create(data: ICreateUserDTO): Promise<IUser>;
  findAll(): Promise<IUser[]>;
  findById(id: string): Promise<IUser | null>;
  findByEmail(email: string): Promise<IUser | null>;
  update(id: string, data: IUpdateUserDTO): Promise<IUser | null>;
  softDelete(id: string): Promise<boolean>;
}

export interface IUserService {
  createUser(data: ICreateUserDTO): Promise<IUser>;
  listUsers(): Promise<IUser[]>;
  getUserById(id: string): Promise<IUser>;
  updateUser(id: string, data: IUpdateUserDTO): Promise<IUser>;
  deleteUser(id: string): Promise<void>;
}
