import { body, checkSchema, param } from 'express-validator';

// export const loginValidation = body('loginOrEmail')
//   .exists()
//   .withMessage('blogId is required')
//   .isString()
//   .withMessage('blogId must be a string');

export const loginValidation = checkSchema(
  {
    loginOrEmail: {
      trim: true,
      exists: true,
      // isLength: { options: { min: 1, max: 30 } },
    },
    password: {
      trim: true,
      exists: true,
      // isLength: { options: { min: 1, max: 100 } },
    },
  },
  ['body'],
);
