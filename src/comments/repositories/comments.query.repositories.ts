import { commentsCollection } from '../../db/collections';
import { ObjectId } from 'mongodb';
import { mapToCommentView } from '../mappers/mapToCommentView';
import { CommentQuery } from '../types/comment.input.dto';
import { mapToCommentPaginationModel } from '../mappers/mapToCommentPaginationModel';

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

  async getAllComments(query: CommentQuery, filter: { postId: string }) {
    const { pageNumber, pageSize, sortDirection, sortBy } = query;

    const skip = (pageNumber - 1) * pageSize;

    const items = await commentsCollection
      .find(filter)
      .sort({ [sortBy]: sortDirection })
      .skip(skip)
      .limit(pageSize)
      .toArray();
    const totalCount = await commentsCollection.countDocuments(filter);

    const commentRepoData = { items, totalCount };
    return mapToCommentPaginationModel(query, commentRepoData);
  },
};
