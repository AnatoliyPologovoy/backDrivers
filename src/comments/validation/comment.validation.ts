import { checkSchema, param } from 'express-validator';

export const idValidation = param('id')
  .exists()
  .withMessage('id is required')
  .isString()
  .withMessage('id must be a string')
  .isMongoId()
  .withMessage('Incorrect format of ObjectId'); // Проверка на формат ObjectId

export const commentInputValidation = checkSchema(
  {
    content: {
      trim: true,
      exists: true,
      isLength: { options: { min: 20, max: 300 } },
    },
  },
  ['body'],
);
