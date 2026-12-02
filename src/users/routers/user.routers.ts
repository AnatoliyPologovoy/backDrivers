import { Router } from 'express';
import { superAdminGuardMiddleware } from '../../auth/middlewares/super-admin.guard.middleware';
import { USER_ROUTES } from './constants';
import {
  createUserByAdmins,
  deleteUser,
  getUsers,
} from './handlers/userHandlers';
import {
  createUserBodyValidation,
  idValidation,
} from '../validation/user.validation';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation/input-validation-result.middleware';
import { paginationAndSortingValidation } from '../../core/middlewares/validation/query-pagination-sorting.validation';
import { SORT_USERS_FIELDS } from '../constants';

export const userRouter = Router();

userRouter.get(
  USER_ROUTES.ROOT,
  superAdminGuardMiddleware,
  paginationAndSortingValidation(SORT_USERS_FIELDS),
  inputValidationResultMiddleware,
  getUsers,
);

userRouter.post(
  USER_ROUTES.ROOT,
  superAdminGuardMiddleware,
  createUserBodyValidation,
  inputValidationResultMiddleware,
  createUserByAdmins,
);

userRouter.delete(
  USER_ROUTES.ID,
  superAdminGuardMiddleware,
  idValidation,
  inputValidationResultMiddleware,
  deleteUser,
);
