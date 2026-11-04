import { usersRepositories } from '../../users/repositories/users.repositories';
import { hashing } from '../../auth/utils/hashing.utils';
import { User, UserRepo, UsersQuery } from '../types/user.type';

export const userService = {
  async create(reqBody: User) {
    const { login, email, password } = reqBody;

    const user = await usersRepositories.getUserByLoginOrByEmail(login, email);
    if (user) {
      return null;
    }
    const hashedPass = await hashing.getHash(password);
    const newUser: UserRepo = {
      login,
      email,
      password: hashedPass,
      createdAt: new Date(),
    };
    const createdId = await usersRepositories.createUser(newUser);

    return createdId.toString();
  },

  async deleteUser(id: string) {
    const result = await usersRepositories.deleteUser(id);
    return result > 0;
  },
};
