import { PaginationSorting } from '../../core/types/pagination-sorting.types';
import { WithId } from 'mongodb';
import { randomUUID } from 'node:crypto';
import { add } from 'date-fns';

export type User = {
  login: string;
  password: string;
  email: string;
};

export type UserRepo = User & {
  createdAt: Date;
  emailConfirmation: {
    // доп поля необходимые для подтверждения
    confirmationCode: string;
    expirationDate: Date;
    isConfirmed: boolean;
  };
  recoveryData: { recoveryCode: string; isActiveMode: boolean };
};

export type UserOutput = {
  id: string;
  login: string;
  email: string;
  createdAt: Date;
};

export type UserMeOutput = {
  userId: string;
  login: string;
  email: string;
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
