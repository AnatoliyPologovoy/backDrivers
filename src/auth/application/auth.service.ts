import { usersRepositories } from '../../users/repositories/users.repositories';
import { Login } from '../types/types';
import { hashing } from '../utils/hashing.utils';

export const authService = {
  async login(reqBody: Login) {
    const { loginOrEmail, password } = reqBody;

    const user = await usersRepositories.getUserByLoginOrEmail(loginOrEmail);
    if (!user) {
      return false;
    }
    const isValidPass = await hashing.check(password, user.password);
    if (!isValidPass) {
      return false;
    }
    return true;
  },
};
