import { CommentQuery } from '../types/comment.input.dto';
import { CommentOutData, CommentRepoData } from '../types/comment.output';
import { mapToCommentView } from './mapToCommentView';

export const mapToCommentPaginationModel = (
  query: CommentQuery,
  postRepoData: CommentRepoData,
): CommentOutData => {
  return {
    pageSize: query.pageSize,
    page: query.pageNumber,
    pagesCount: Math.ceil(postRepoData.totalCount / query.pageSize),
    totalCount: postRepoData.totalCount,
    items: postRepoData.items.map(mapToCommentView),
  };
};
