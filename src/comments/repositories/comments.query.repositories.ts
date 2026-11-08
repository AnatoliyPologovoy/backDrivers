import { commentsCollection } from '../../db/collections';
import { ObjectId } from 'mongodb';
import { mapToCommentView } from '../mappers/mapToCommentView';

export const commentsQueryRepositories = {
  async getCommentById(commentId: string) {
    const commentDb = await commentsCollection.findOne({
      _id: new ObjectId(commentId),
    });
    if (commentDb) {
      return mapToCommentView(commentDb);
    }
    return null;
  },
};
