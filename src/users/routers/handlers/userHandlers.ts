import { userService } from '../../application/user.service';
import { Request, Response } from 'express';
import { User, UserOutput, UsersOutData } from '../../types/user.type';
import { HTTP_STATUS } from '../../../core/constants';
import { getErrorResponse } from '../../../core/utils';
import { usersQueryRepositories } from '../../repositories/users.query.repositories';
import { getQueryWithDefault } from '../../../core/utils/getQueryWithDefault';
import { PaginationSorting } from '../../../core/types/pagination-sorting.types';

export const getUsers = async (
  req: Request<{}, UsersOutData, {}, Record<string, any>>,
  res: Response,
) => {
  try {
    const query = getQueryWithDefault<PaginationSorting>(req);
    const users = await usersQueryRepositories.getAllUsers(query);
    return res.status(HTTP_STATUS.OK).send(users);
  } catch (e) {
    console.log('Error getUsers ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

export const createUser = async (
  req: Request<{}, UserOutput, User, Record<string, any>>,
  res: Response,
) => {
  try {
    const createdId = await userService.create(req.body);
    if (!createdId) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        getErrorResponse([
          {
            message: 'User with this email or login is exist',
            field: 'email',
          },
        ]),
      );
    }
    const user = await usersQueryRepositories.getUserById(createdId);

    if (!user) {
      throw new Error('createdBlogId not found');
    }

    return res.status(HTTP_STATUS.CREATED).send(user);
  } catch (e) {
    console.log('Error createUser ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

export const deleteUser = async (
  req: Request<{ id: string }, void, void>,
  res: Response,
) => {
  try {
    const isDeleted = await userService.deleteUser(req.params.id);
    if (isDeleted) {
      return res.sendStatus(HTTP_STATUS.NO_CONTENT);
    } else {
      return res.sendStatus(HTTP_STATUS.NOT_FOUND);
    }
  } catch (e) {
    console.log('Error deleteUser ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};
