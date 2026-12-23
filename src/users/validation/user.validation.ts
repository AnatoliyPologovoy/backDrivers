import { body, checkSchema, param } from 'express-validator';

export const idValidation = param('id')
  .exists()
  .withMessage('id is required')
  .isString()
  .withMessage('id must be a string')
  .isMongoId()
  .withMessage('Incorrect format of ObjectId');

const LOGIN_REGEX = /^[a-zA-Z0-9_-]*$/;

export const createUserBodyValidation = checkSchema(
  {
    login: {
      trim: true,
      exists: true,
      isLength: { options: { min: 3, max: 10 } },
      matches: { options: LOGIN_REGEX },
    },
    password: {
      trim: true,
      exists: true,
      isLength: { options: { min: 6, max: 20 } },
    },
    email: {
      trim: true,
      exists: true,
      isEmail: true,
    },
  },
  ['body'],
);

export const confirmCodeUserBodyValidation = checkSchema(
  {
    code: {
      trim: true,
      exists: true,
    },
  },
  ['body'],
);

export const emailValidation = checkSchema(
  {
    email: {
      trim: true,
      exists: true,
      isEmail: true,
    },
  },
  ['body'],
);

export const newPasswordValidation = checkSchema(
  {
    newPassword: {
      trim: true,
      exists: true,
      isLength: { options: { min: 6, max: 20 } },
    },
    recoveryCode: {
      trim: true,
      exists: true,
    },
  },
  ['body'],
);
