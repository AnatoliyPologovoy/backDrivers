import { Comment } from '../types/comment';
import { WithId } from 'mongodb';

export const mapToCommentView = (commentDb: WithId<Comment>) => {
  return {
    id: commentDb._id.toString(),
    content: commentDb.content,
    createdAt: commentDb.createdAt,
    commentatorInfo: commentDb.commentatorInfo,
  };
};
