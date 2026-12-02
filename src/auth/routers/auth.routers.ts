import { Router } from 'express';
import { AUTH_ROUTES } from './constants';
import { loginValidation } from '../validation/login.validation';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation/input-validation-result.middleware';
import { login, me, registration } from './handlers/auth.handlers';
import { accessTokenGuard } from '../middlewares/accessToken.guard.middlewares';
import { createUserBodyValidation } from '../../users/validation/user.validation';

export const authRouter = Router();

authRouter.post(
  AUTH_ROUTES.LOGIN,
  loginValidation,
  inputValidationResultMiddleware,
  login,
);

authRouter.post(
  AUTH_ROUTES.REGISTRATION,
  createUserBodyValidation,
  inputValidationResultMiddleware,
  registration,
);

authRouter.get(
  AUTH_ROUTES.ME,
  accessTokenGuard,
  inputValidationResultMiddleware,
  me,
);
