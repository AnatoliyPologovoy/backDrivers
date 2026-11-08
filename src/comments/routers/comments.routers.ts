import { Router } from 'express';
import { COMMENTS_ROUTES } from './constants';
import {
  deleteById,
  getCommentById,
  updateById,
} from './handlers/comments.handlers';
import {
  commentInputValidation,
  idValidation,
} from '../validation/comment.validation';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation/input-validation-result.middleware';
import { accessTokenGuard } from '../../auth/middlewares/accessToken.guard.middlewares';

export const commentsRouter = Router();

//Get all
// commentsRouter.get(COMMENTS_ROUTES.ROOT, getAllComments);

//createComment
// commentsRouter.post(COMMENTS_ROUTES.ROOT, createComment);

//getCommentById
commentsRouter.get(
  COMMENTS_ROUTES.ID,
  idValidation,
  inputValidationResultMiddleware,
  getCommentById,
);

//updateById
commentsRouter.put(
  COMMENTS_ROUTES.ID,
  accessTokenGuard,
  idValidation,
  commentInputValidation,
  inputValidationResultMiddleware,
  updateById,
);

//delete
commentsRouter.delete(
  COMMENTS_ROUTES.ID,
  accessTokenGuard,
  idValidation,
  commentInputValidation,
  inputValidationResultMiddleware,
  deleteById,
);
