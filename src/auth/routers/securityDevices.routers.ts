import { Router } from 'express';
import { SECURITY_DEVICES } from './constants';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation/input-validation-result.middleware';
import { refreshTokenGuard } from '../middlewares/refreshToken.guard.middlewares';
import { idValidation } from '../validation/devices.validation';
import { deleteAll, deleteById, getAll } from './handlers/devices.handlers';

export const securityDevices = Router({});

securityDevices.get(
  SECURITY_DEVICES.ROOT,
  refreshTokenGuard,
  inputValidationResultMiddleware,
  getAll,
);

securityDevices.delete(
  SECURITY_DEVICES.ROOT,
  refreshTokenGuard,
  inputValidationResultMiddleware,
  deleteAll,
);

securityDevices.delete(
  SECURITY_DEVICES.ID,
  idValidation,
  refreshTokenGuard,
  inputValidationResultMiddleware,
  deleteById,
);
