import { ObjectId } from 'mongodb';
import { CommentInput } from '../types/comment.input.dto';
import { commentsCollection } from '../../db/collections';
import { Comment } from '../types/comment';

export const commentsRepositories = {
  async updateComment(id: string, comment: CommentInput) {
    const result = await commentsCollection.updateOne(
      {
        _id: new ObjectId(id),
      },
      { $set: comment },
    );

    return result.modifiedCount > 0;
  },

  async getCommentById(id: string) {
    const comment = await commentsCollection.findOne({ _id: new ObjectId(id) });
    return comment;
  },

  async deleteComment(id: string) {
    const result = await commentsCollection.deleteOne({
      _id: new ObjectId(id),
    });
    return result.deletedCount > 0;
  },

  async createComment(newComment: Comment) {
    const result = await commentsCollection.insertOne(newComment);
    return result.insertedId;
  },
};
