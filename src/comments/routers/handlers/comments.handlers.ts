import { Request, Response } from 'express';
import { CommentInput } from '../../types/comment.input.dto';
import { CommentView } from '../../types/comment';
import { commentsQueryRepositories } from '../../repositories/comments.query.repositories';
import { HTTP_STATUS } from '../../../core/constants';
import { commentsService } from '../../application/comments.service';

// export const getAllComments = async (
//   req: Request<{}, CommentView[], {}, Record<string, any>>,
//   res: Response,
// ) => {};
//
// export const createComment = async (
//   req: Request<{ postId: string }, CommentView, CommentInput>,
//   res: Response,
// ) => {};

export const getCommentById = async (
  req: Request<{ id: string }, CommentView, void>,
  res: Response,
) => {
  try {
    const comment = await commentsQueryRepositories.getCommentById(
      req.params.id,
    );
    if (comment) {
      return res.sendStatus(HTTP_STATUS.OK).send(comment);
    }
    res.sendStatus(HTTP_STATUS.NOT_FOUND);
  } catch (e) {
    console.error('Error getCommentById ' + e);
    res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

export const updateById = async (
  req: Request<{ id: string }, void, CommentInput>,
  res: Response,
) => {
  try {
    const result = await commentsService.updateComment(
      req.user?.id || '',
      req.params.id,
      req.body,
    );
    return res.sendStatus(result.status);
  } catch (e) {
    console.error('Error updateById ' + e);
    res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

export const deleteById = async (
  req: Request<{ id: string }, void, void>,
  res: Response,
) => {
  try {
    const result = await commentsService.deleteComment(
      req.user?.id || '',
      req.params.id,
    );
    return res.sendStatus(result.status);
  } catch (e) {
    console.error('Error deleteById ' + e);
    res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};
