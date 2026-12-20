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

export const createUserByAdmins = async (
  req: Request<{}, UserOutput, User, Record<string, any>>,
  res: Response,
) => {
  try {
    console.log('createUserByAdmins', req.body);
    const createdResult = await userService.create(req.body, false);
    const userId = createdResult.data?.createdId;
    if (!userId) {
      return res
        .status(createdResult.status)
        .json(getErrorResponse(createdResult.extensions));
    }
    const user = await usersQueryRepositories.getUserById(userId);

    if (!user) {
      throw new Error('createUserByAdmins userId not found');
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
