import { WithId } from 'mongodb';

import { UserOutput, UserRepo } from '../types/user.type';

export const mapToUserOutput = (item: WithId<UserRepo>): UserOutput => {
  return {
    id: item._id.toString(),
    login: item.login,
    email: item.email,
    createdAt: item.createdAt,
  };
};
