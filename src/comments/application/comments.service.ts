import { CommentInput } from '../types/comment.input.dto';
import { commentsRepositories } from '../repositories/comments.repositories';
import { ResultObject } from '../../core/ResultObject/ResultObject';
import { HTTP_STATUS } from '../../core/constants';

export const commentsService = {
  updateComment: async (
    userId: string,
    commentId: string,
    comment: CommentInput,
  ) => {
    const commentDb = await commentsRepositories.getCommentById(commentId);
    if (!commentDb) {
      return new ResultObject(HTTP_STATUS.NOT_FOUND, null, []);
    }
    if (commentDb.commentatorInfo.userId !== userId) {
      return new ResultObject(HTTP_STATUS.FORBIDDEN, null, []);
    }
    const result = await commentsRepositories.updateComment(commentId, comment);
    if (result) {
      return new ResultObject(HTTP_STATUS.NO_CONTENT, null, []);
    }
    return new ResultObject(HTTP_STATUS.NOT_FOUND, null, []);
  },

  deleteComment: async (userId: string, commentId: string) => {
    const commentDb = await commentsRepositories.getCommentById(commentId);
    if (!commentDb) {
      return new ResultObject(HTTP_STATUS.NOT_FOUND, null, []);
    }
    if (commentDb.commentatorInfo.userId !== userId) {
      return new ResultObject(HTTP_STATUS.FORBIDDEN, null, []);
    }
    const result = await commentsRepositories.deleteComment(commentId);
    if (result) {
      return new ResultObject(HTTP_STATUS.NO_CONTENT, null, []);
    }
    return new ResultObject(HTTP_STATUS.NOT_FOUND, null, []);
  },
};
