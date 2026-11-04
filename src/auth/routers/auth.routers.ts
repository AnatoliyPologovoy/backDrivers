import { Router } from 'express';
import { AUTH_ROUTES } from './constants';
import { loginValidation } from '../validation/login.validation';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation/input-validation-result.middleware';
import { login } from './handlers/auth.handlers';

export const authRouter = Router();

authRouter.post(
  AUTH_ROUTES.LOGIN,
  loginValidation,
  inputValidationResultMiddleware,
  login,
);
