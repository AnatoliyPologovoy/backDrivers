import { Comment } from '../types/comment';
import { WithId } from 'mongodb';

export const mapToCommentView = (commentDb: WithId<Comment>) => {
  return { ...commentDb, id: commentDb._id.toString() };
};
