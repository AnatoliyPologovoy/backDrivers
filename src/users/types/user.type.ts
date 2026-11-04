import { PaginationSorting } from '../../core/types/pagination-sorting.types';
import { WithId } from 'mongodb';

export type User = {
  login: string;
  password: string;
  email: string;
};

export type UserRepo = User & { createdAt: Date };

export type UserOutput = {
  id: string;
  login: string;
  email: string;
  createdAt: Date;
};

export type UsersQuery = {
  searchLoginTerm?: string;
  searchEmailTerm?: string;
} & PaginationSorting;

export type UsersRepoData = { totalCount: number; items: WithId<UserRepo>[] };

export type UsersOutData = {
  pagesCount: number;
  page: number;
  pageSize: number;
  totalCount: number;
  items: UserOutput[];
};
