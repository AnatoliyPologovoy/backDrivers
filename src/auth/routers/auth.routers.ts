import { Router } from 'express';
import { AUTH_ROUTES } from './constants';
import { loginValidation } from '../validation/login.validation';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation/input-validation-result.middleware';
import {
  confirmRegistration,
  login,
  logout,
  me,
  passwordRecovery,
  refreshToken,
  registration,
  resendingConfirmCode,
  setNewPassword,
} from './handlers/auth.handlers';
import { accessTokenGuard } from '../middlewares/accessToken.guard.middlewares';
import {
  confirmCodeUserBodyValidation,
  createUserBodyValidation,
  emailValidation,
  newPasswordValidation,
} from '../../users/validation/user.validation';
import { refreshTokenGuard } from '../middlewares/refreshToken.guard.middlewares';
import { rateLimitMiddleware } from '../../core/middlewares/validation/rateLimit.validation';

export const authRouter = Router();

authRouter.post(
  AUTH_ROUTES.LOGIN,
  rateLimitMiddleware(10, 5),
  loginValidation,
  inputValidationResultMiddleware,
  login,
);

authRouter.post(
  AUTH_ROUTES.REGISTRATION,
  rateLimitMiddleware(10, 5),
  createUserBodyValidation,
  inputValidationResultMiddleware,
  registration,
);

authRouter.post(
  AUTH_ROUTES.REGISTRATION_CONFIRMATION,
  rateLimitMiddleware(10, 5),
  confirmCodeUserBodyValidation,
  inputValidationResultMiddleware,
  confirmRegistration,
);

authRouter.post(
  AUTH_ROUTES.REGISTRATION_EMAIL_RESENDING,
  rateLimitMiddleware(10, 5),
  emailValidation,
  inputValidationResultMiddleware,
  resendingConfirmCode,
);

authRouter.post(
  AUTH_ROUTES.PASSWORD_RECOVERY,
  rateLimitMiddleware(10, 5),
  emailValidation,
  inputValidationResultMiddleware,
  passwordRecovery,
);

authRouter.post(
  AUTH_ROUTES.NEW_PASSWORD,
  rateLimitMiddleware(10, 5),
  newPasswordValidation,
  inputValidationResultMiddleware,
  setNewPassword,
);

authRouter.get(
  AUTH_ROUTES.ME,
  accessTokenGuard,
  inputValidationResultMiddleware,
  me,
);

authRouter.post(
  AUTH_ROUTES.REFRESH_TOKEN,
  refreshTokenGuard,
  inputValidationResultMiddleware,
  refreshToken,
);

authRouter.post(
  AUTH_ROUTES.LOGOUT,
  refreshTokenGuard,
  inputValidationResultMiddleware,
  logout,
);
