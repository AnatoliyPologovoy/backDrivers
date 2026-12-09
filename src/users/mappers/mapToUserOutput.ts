import { WithId } from 'mongodb';

import { UserMeOutput, UserOutput, UserRepo } from '../types/user.type';

export const mapToUserOutput = (item: WithId<UserRepo>): UserOutput => {
  return {
    id: item._id.toString(),
    login: item.login,
    email: item.email,
    createdAt: item.createdAt,
  };
};

export const mapToUserForMeOutput = (item: WithId<UserRepo>): UserMeOutput => {
  return {
    userId: item._id.toString(),
    login: item.login,
    email: item.email,
  };
};
