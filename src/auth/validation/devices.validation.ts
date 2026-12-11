import { param } from 'express-validator';

export const idValidation = param('id')
  .exists()
  .withMessage('deviceId is required')
  .isString()
  .withMessage('deviceId must be a string');
