import { userCollection } from '../../db/collections';
import { UserRepo } from '../types/user.type';
import { ObjectId } from 'mongodb';

export const usersRepositories = {
  async getUserByLoginOrEmail(loginOrEmail: string) {
    const user = await userCollection.findOne({
      $or: [{ login: loginOrEmail }, { email: loginOrEmail }],
    });

    return user;
  },

  async getUserByLoginOrByEmail(login: string, email: string) {
    const user = await userCollection.findOne({
      $or: [{ login }, { email }],
    });

    return user;
  },

  async getUserById(userId: string) {
    const user = await userCollection.findOne({
      _id: new ObjectId(userId),
    });

    return user;
  },

  async createUser(user: UserRepo) {
    const result = await userCollection.insertOne(user);
    return result.insertedId;
  },

  async deleteUser(id: string) {
    const result = await userCollection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount;
  },
};
