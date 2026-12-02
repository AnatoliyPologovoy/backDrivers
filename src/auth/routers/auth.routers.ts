import { Router } from 'express';
import { AUTH_ROUTES } from './constants';
import { loginValidation } from '../validation/login.validation';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation/input-validation-result.middleware';
import {
  confirmRegistration,
  login,
  me,
  registration,
} from './handlers/auth.handlers';
import { accessTokenGuard } from '../middlewares/accessToken.guard.middlewares';
import {
  confirmCodeUserBodyValidation,
  createUserBodyValidation,
} from '../../users/validation/user.validation';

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

authRouter.post(
  AUTH_ROUTES.REGISTRATION_CONFIRMATION,
  confirmCodeUserBodyValidation,
  inputValidationResultMiddleware,
  confirmRegistration,
);

authRouter.get(
  AUTH_ROUTES.ME,
  accessTokenGuard,
  inputValidationResultMiddleware,
  me,
);
