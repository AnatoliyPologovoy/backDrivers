import { Response, Request } from 'express';
import { Post } from '../../types/post';
import { HTTP_STATUS } from '../../../core/constants';
import { PostInput } from '../../types/post.input.dto';
import { postsService } from '../../aplication/posts.service';
import { PostOutData } from '../../types/post.output';
import { PaginationSorting } from '../../../core/types/pagination-sorting.types';
import { getQueryWithDefault } from '../../../core/utils/getQueryWithDefault';
import { postsQueryRepositories } from '../../repositories/posts.query.repositories';
import { commentsQueryRepositories } from '../../../comments/repositories/comments.query.repositories';
import { CommentInput } from '../../../comments/types/comment.input.dto';
import { commentsService } from '../../../comments/application/comments.service';

export const getAllPosts = async (
  req: Request<{}, PostOutData, {}, Record<string, any>>,
  res: Response,
) => {
  try {
    const query = getQueryWithDefault<PaginationSorting>(req);
    const posts = await postsQueryRepositories.findAllPosts(query);
    res.status(HTTP_STATUS.OK).send(posts);
  } catch (e) {
    console.log('Error getting all posts ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

export const createPost = async (
  req: Request<Record<string, any> | undefined, Post, PostInput>,
  res: Response,
) => {
  try {
    const createdPostId = await postsService.createPost(req.body);
    const post = await postsQueryRepositories.getPostById(createdPostId);
    if (!post) {
      throw new Error('createdPostId not found');
    }
    return res.status(HTTP_STATUS.CREATED).send(post);
  } catch (e) {
    console.log('Error createPost ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

export const getPostById = async (
  req: Request<{ id: string }, void, Post>,
  res: Response,
) => {
  try {
    const post = await postsQueryRepositories.getPostById(req.params.id);
    if (post) {
      return res.status(HTTP_STATUS.OK).send(post);
    } else {
      return res.sendStatus(HTTP_STATUS.NOT_FOUND);
    }
  } catch (e) {
    console.log('Error getPostById ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

export const updateById = async (
  req: Request<{ id: string }, void, PostInput>,
  res: Response,
) => {
  try {
    const isUpdated = await postsService.updateById(req.params.id, req.body);

    if (isUpdated) {
      return res.sendStatus(HTTP_STATUS.NO_CONTENT);
    } else {
      return res.sendStatus(HTTP_STATUS.NOT_FOUND);
    }
  } catch (e) {
    console.log('Error updateById ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

export const deleteById = async (
  req: Request<{ id: string }, void, void>,
  res: Response,
) => {
  try {
    const isDeleted = await postsService.deleteById(req.params.id);
    if (isDeleted) {
      return res.sendStatus(HTTP_STATUS.NO_CONTENT);
    } else {
      return res.sendStatus(HTTP_STATUS.NOT_FOUND);
    }
  } catch (e) {
    console.log('Error deleteById ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

export const getAllComments = async (
  req: Request<{ id: string }, {}, Record<string, any>>,
  res: Response,
) => {
  try {
    const query = getQueryWithDefault<PaginationSorting>(req);
    const result = await postsService.checkPostId(req.params.id);
    if (!result.data) {
      res.sendStatus(result.status);
      return;
    }
    const comments = await commentsQueryRepositories.getAllComments(query, {
      postId: req.params.id,
    });
    return res.status(HTTP_STATUS.OK).send(comments);
  } catch (e) {
    console.log('Error getAllComments ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

export const createComment = async (
  req: Request<{ id: string }, {}, CommentInput, Record<string, any>>,
  res: Response,
) => {
  try {
    const checkPostIdResult = await postsService.checkPostId(req.params.id);
    if (!checkPostIdResult.data) {
      return res.sendStatus(checkPostIdResult.status);
    }
    const createResult = await commentsService.createComment(
      req.user?.id,
      req.params.id,
      req.body.content,
    );

    if (!createResult.data) {
      return res.sendStatus(createResult.status);
    }

    const createdComment = await commentsQueryRepositories.getCommentById(
      createResult.data.commentId,
    );

    return res.status(HTTP_STATUS.CREATED).send(createdComment);
  } catch (e) {
    console.log('Error createComment ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};
