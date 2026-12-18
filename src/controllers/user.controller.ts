import { Request, Response } from 'express';
import { AppError } from '../errors/app-error';
import { IUserService } from '../interfaces/user.interface';

export class UserController {
  constructor(private readonly userService: IUserService) {}

  private handleError(res: Response, fallbackMessage: string, error: unknown): Response {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    return res.status(500).json({ message: fallbackMessage, error });
  }

  async createUser(req: Request, res: Response): Promise<Response> {
    try {
      const newUser = await this.userService.createUser(req.body);
      return res.status(201).json(newUser);
    } catch (error) {
      return this.handleError(res, 'Erro ao criar usuário', error);
    }
  }

  async listUsers(_req: Request, res: Response): Promise<Response> {
    try {
      const users = await this.userService.listUsers();
      return res.status(200).json(users);
    } catch (error) {
      return this.handleError(res, 'Erro ao listar usuários', error);
    }
  }

  async getUserById(req: Request, res: Response): Promise<Response> {
    try {
      const user = await this.userService.getUserById(req.params.id);
      return res.status(200).json(user);
    } catch (error) {
      return this.handleError(res, 'Erro ao buscar usuário', error);
    }
  }

  async updateUser(req: Request, res: Response): Promise<Response> {
    try {
      const updatedUser = await this.userService.updateUser(req.params.id, req.body);
      return res.status(200).json(updatedUser);
    } catch (error) {
      return this.handleError(res, 'Erro ao atualizar usuário', error);
    }
  }

  async deleteUser(req: Request, res: Response): Promise<Response> {
    try {
      await this.userService.deleteUser(req.params.id);
      return res.status(200).json({ message: 'Usuário removido com sucesso' });
    } catch (error) {
      return this.handleError(res, 'Erro ao remover usuário', error);
    }
  }
}
