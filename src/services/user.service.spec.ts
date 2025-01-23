import { UserService } from './user.service';

describe('UserService', () => {
  let userService: UserService;

  beforeEach(() => {
    userService = new UserService();
  });

  describe('createUser', () => {
    it('deve criar um novo usuário com sucesso', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com'
      };

      const newUser = await userService.createUser(userData);

      expect(newUser).toHaveProperty('id');
      expect(newUser.name).toBe(userData.name);
      expect(newUser.email).toBe(userData.email);
    });

    it('deve gerar um ID único para cada usuário', async () => {
      const userData1 = {
        name: 'User 1',
        email: 'user1@example.com'
      };

      const userData2 = {
        name: 'User 2',
        email: 'user2@example.com'
      };

      const user1 = await userService.createUser(userData1);
      const user2 = await userService.createUser(userData2);

      expect(user1.id).not.toBe(user2.id);
    });
  });
});
