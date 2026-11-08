import { PaginationSorting } from '../../core/types/pagination-sorting.types';

export type CommentInput = {
  content: string; //maxLength: 300
};

export type CommentQuery = PaginationSorting;
