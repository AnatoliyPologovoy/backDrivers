import { WithId } from 'mongodb';
import { Comment, CommentView } from './comment';

export type CommentRepoData = { items: WithId<Comment>[]; totalCount: number };

export type CommentOutData = {
  pagesCount: number;
  page: number;
  pageSize: number;
  totalCount: number;
  items: CommentView[];
};
