import { userCollection } from '../../db/collections';
import { User } from '../types/user.type';

export const usersRepositories = {
  async getUserByLoginOrEmail(loginOrEmail: string) {
    const user = await userCollection.findOne({
      $or: [{ login: loginOrEmail }, { email: loginOrEmail }],
    });

    return user;
  },
};
