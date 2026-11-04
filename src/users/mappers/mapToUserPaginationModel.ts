import { UsersRepoData, UsersQuery, UsersOutData } from '../types/user.type';
import { mapToUserOutput } from './mapToUserOutput';

export const mapToUsersPaginationModel = (
  query: UsersQuery,
  userRepoData: UsersRepoData,
): UsersOutData => {
  return {
    pageSize: query.pageSize,
    page: query.pageNumber,
    pagesCount: Math.ceil(userRepoData.totalCount / query.pageSize),
    totalCount: userRepoData.totalCount,
    items: userRepoData.items.map(mapToUserOutput),
  };
};
