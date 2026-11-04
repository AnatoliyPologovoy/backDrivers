import { userCollection } from '../../db/collections';
import { UsersQuery } from '../types/user.type';
import { ObjectId } from 'mongodb';
import { mapToUserOutput } from '../mappers/mapToUserOutput';
import { mapToUsersPaginationModel } from '../mappers/mapToUserPaginationModel';

export const usersQueryRepositories = {
  async getAllUsers(usersQuery: UsersQuery) {
    const { pageNumber, pageSize, sortDirection, sortBy } = usersQuery;
    const { searchEmailTerm, searchLoginTerm } = usersQuery;

    const skip = (pageNumber - 1) * pageSize;
    const filter: Record<string, object> = {};

    if (searchEmailTerm) {
      filter.email = { $regex: searchEmailTerm, $options: 'i' };
    }
    if (searchLoginTerm) {
      filter.login = { $regex: searchLoginTerm, $options: 'i' };
    }

    const items = await userCollection
      .find(filter)
      .sort({ [sortBy]: sortDirection })
      .skip(skip)
      .limit(pageSize)
      .toArray();
    const totalCount = await userCollection.countDocuments(filter);

    const repoData = { items, totalCount };

    return mapToUsersPaginationModel(usersQuery, repoData);
  },

  async getUserById(id: string) {
    const user = await userCollection.findOne({ _id: new ObjectId(id) });
    return user !== null ? mapToUserOutput(user) : null;
  },
};
