import express from 'express';

import request from 'supertest';
import { setupApp } from '../../../src/setup-app';
import { HTTP_STATUS } from '../../../src/core/constants';
import { runDB, stopDb } from '../../../src/db/mongo.db';
import { SETTINGS } from '../../../src/settings/config';
import { User } from '../../../src/users/types/user.type';
import { BlogInput } from '../../../src/blogs/types/blog.input.dto';
import { PostInput } from '../../../src/post/types/post.input.dto';
import { CommentView } from '../../../src/comments/types/comment';
import { CommentOutData } from '../../../src/comments/types/comment.output';

describe('Comments API', () => {
  const app = express();
  setupApp(app);

  // Basic-токен для admin:qwerty
  const authHeader = {
    Authorization: `Basic ${Buffer.from('admin:qwerty').toString('base64')}`,
  };

  // Валидный ObjectId, которого заведомо нет в коллекции
  const NON_EXISTING_ID = 'aaaaaaaaaaaaaaaaaaaaaaaa';

  const commentContent = 'This is a valid comment content';
  const updatedContent = 'This is an updated comment content';

  const mockBlog: BlogInput = {
    name: 'comment blog',
    description: 'blog for comments',
    websiteUrl: 'https://comments.com',
  };

  // Пост создаётся на сервере, поэтому createdAt и blogId в теле не нужны
  type SeedPost = Omit<PostInput, 'createdAt' | 'blogId'>;

  const mockPost: SeedPost = {
    title: 'comment post',
    shortDescription: 'post for comments',
    content: 'Some content about comments',
  };

  const authorUser: User = {
    login: 'author',
    password: 'qwerty123',
    email: 'author@example.com',
  };

  const otherUser: User = {
    login: 'other',
    password: 'qwerty123',
    email: 'other@example.com',
  };

  const createUser = async (user: User) => {
    const res = await request(app)
      .post('/users')
      .set(authHeader)
      .send(user)
      .expect(HTTP_STATUS.CREATED);

    return res.body;
  };

  const loginUser = async (user: User) => {
    const res = await request(app)
      .post('/auth/login')
      .send({ loginOrEmail: user.login, password: user.password })
      .expect(HTTP_STATUS.OK);

    return res.body.accessToken as string;
  };

  const bearer = (accessToken: string) => ({
    Authorization: `Bearer ${accessToken}`,
  });

  const createPost = async (post: SeedPost = mockPost) => {
    const blogRes = await request(app)
      .post('/blogs')
      .set(authHeader)
      .send(mockBlog)
      .expect(HTTP_STATUS.CREATED);

    const res = await request(app)
      .post('/posts')
      .set(authHeader)
      .send({ ...post, blogId: blogRes.body.id })
      .expect(HTTP_STATUS.CREATED);

    return res.body;
  };

  const createComment = async (
    postId: string,
    accessToken: string,
    content: string = commentContent,
  ) => {
    const res = await request(app)
      .post(`/posts/${postId}/comments`)
      .set(bearer(accessToken))
      .send({ content })
      .expect(HTTP_STATUS.CREATED);

    return res.body as CommentView;
  };

  // Готовит пост и автора, возвращает всё нужное для сценариев
  const createSeedData = async () => {
    const author = await createUser(authorUser);
    const accessToken = await loginUser(authorUser);
    const post = await createPost();

    return { author, accessToken, post };
  };

  beforeAll(async () => {
    await runDB(SETTINGS.MONGO_URI);
  }, 100000);

  beforeEach(async () => {
    await request(app)
      .delete('/testing/all-data')
      .expect(HTTP_STATUS.NO_CONTENT);
  });

  // Закрываем соединение с БД, чтобы процесс тестов корректно завершался.
  afterAll(async () => {
    await stopDb();
  });

  describe('POST /posts/:id/comments', () => {
    it('should create comment for post and return view model', async () => {
      const { author, accessToken, post } = await createSeedData();

      const res = await request(app)
        .post(`/posts/${post.id}/comments`)
        .set(bearer(accessToken))
        .send({ content: commentContent })
        .expect(HTTP_STATUS.CREATED);

      expect(res.body).toEqual({
        id: expect.any(String),
        content: commentContent,
        commentatorInfo: {
          userId: author.id,
          userLogin: authorUser.login,
        },
        createdAt: expect.any(String),
      });
      expect(res.body).not.toHaveProperty('postId');
      expect(res.body).not.toHaveProperty('_id');
    });

    it('should return 401 without auth', async () => {
      const post = await createPost();

      await request(app)
        .post(`/posts/${post.id}/comments`)
        .send({ content: commentContent })
        .expect(HTTP_STATUS.UNAUTHORIZED);
    });

    it('should return 404 for not existing post', async () => {
      await createUser(authorUser);
      const accessToken = await loginUser(authorUser);

      await request(app)
        .post(`/posts/${NON_EXISTING_ID}/comments`)
        .set(bearer(accessToken))
        .send({ content: commentContent })
        .expect(HTTP_STATUS.NOT_FOUND);
    });

    it('should return 400 for invalid post id', async () => {
      const { accessToken } = await createSeedData();

      const res = await request(app)
        .post('/posts/not-an-object-id/comments')
        .set(bearer(accessToken))
        .send({ content: commentContent })
        .expect(HTTP_STATUS.BAD_REQUEST);

      expect(res.body.errorsMessages[0].field).toBe('id');
    });

    it('should return 400 for too short content', async () => {
      const { accessToken, post } = await createSeedData();

      const res = await request(app)
        .post(`/posts/${post.id}/comments`)
        .set(bearer(accessToken))
        .send({ content: 'too short' })
        .expect(HTTP_STATUS.BAD_REQUEST);

      expect(res.body.errorsMessages[0].field).toBe('content');
    });

    it('should return 400 for too long content', async () => {
      const { accessToken, post } = await createSeedData();

      const res = await request(app)
        .post(`/posts/${post.id}/comments`)
        .set(bearer(accessToken))
        .send({ content: 'a'.repeat(301) })
        .expect(HTTP_STATUS.BAD_REQUEST);

      expect(res.body.errorsMessages[0].field).toBe('content');
    });

    it('should return only comments of requested post', async () => {
      const { accessToken, post } = await createSeedData();
      const anotherPost = await createPost({
        title: 'another post',
        shortDescription: 'another post for comments',
        content: 'another content',
      });

      await createComment(post.id, accessToken, 'comment of the first post');
      await createComment(anotherPost.id, accessToken, 'comment of second post');

      const firstPostComments = await request(app)
        .get(`/posts/${post.id}/comments`)
        .expect(HTTP_STATUS.OK);

      expect(firstPostComments.body.totalCount).toBe(1);
      expect(
        (firstPostComments.body as CommentOutData).items.map((c) => c.content),
      ).toEqual(['comment of the first post']);
    });
  });

  describe('GET /comments/:id', () => {
    it('should return comment by id', async () => {
      const { accessToken, post } = await createSeedData();
      const createdComment = await createComment(post.id, accessToken);

      const res = await request(app)
        .get(`/comments/${createdComment.id}`)
        .expect(HTTP_STATUS.OK);

      expect(res.body).toEqual(createdComment);
    });

    it('should return 404 for not existing comment', async () => {
      await request(app)
        .get(`/comments/${NON_EXISTING_ID}`)
        .expect(HTTP_STATUS.NOT_FOUND);
    });

    it('should return 400 for invalid id', async () => {
      const res = await request(app)
        .get('/comments/not-an-object-id')
        .expect(HTTP_STATUS.BAD_REQUEST);

      expect(res.body.errorsMessages[0].field).toBe('id');
    });
  });

  describe('PUT /comments/:id', () => {
    it('should update own comment', async () => {
      const { accessToken, post } = await createSeedData();
      const createdComment = await createComment(post.id, accessToken);

      await request(app)
        .put(`/comments/${createdComment.id}`)
        .set(bearer(accessToken))
        .send({ content: updatedContent })
        .expect(HTTP_STATUS.NO_CONTENT);

      const res = await request(app)
        .get(`/comments/${createdComment.id}`)
        .expect(HTTP_STATUS.OK);

      expect(res.body.content).toBe(updatedContent);
    });

    it('should return 403 when updating comment of another user', async () => {
      const { accessToken, post } = await createSeedData();
      const createdComment = await createComment(post.id, accessToken);

      await createUser(otherUser);
      const otherAccessToken = await loginUser(otherUser);

      await request(app)
        .put(`/comments/${createdComment.id}`)
        .set(bearer(otherAccessToken))
        .send({ content: updatedContent })
        .expect(HTTP_STATUS.FORBIDDEN);

      const res = await request(app)
        .get(`/comments/${createdComment.id}`)
        .expect(HTTP_STATUS.OK);

      expect(res.body.content).toBe(commentContent);
    });

    it('should return 401 without auth', async () => {
      const { accessToken, post } = await createSeedData();
      const createdComment = await createComment(post.id, accessToken);

      await request(app)
        .put(`/comments/${createdComment.id}`)
        .send({ content: updatedContent })
        .expect(HTTP_STATUS.UNAUTHORIZED);
    });

    it('should return 404 for not existing comment', async () => {
      const { accessToken } = await createSeedData();

      await request(app)
        .put(`/comments/${NON_EXISTING_ID}`)
        .set(bearer(accessToken))
        .send({ content: updatedContent })
        .expect(HTTP_STATUS.NOT_FOUND);
    });

    it('should return 400 for invalid content', async () => {
      const { accessToken, post } = await createSeedData();
      const createdComment = await createComment(post.id, accessToken);

      const res = await request(app)
        .put(`/comments/${createdComment.id}`)
        .set(bearer(accessToken))
        .send({ content: 'too short' })
        .expect(HTTP_STATUS.BAD_REQUEST);

      expect(res.body.errorsMessages[0].field).toBe('content');
    });
  });

  describe('DELETE /comments/:id', () => {
    it('should delete own comment', async () => {
      const { accessToken, post } = await createSeedData();
      const createdComment = await createComment(post.id, accessToken);

      await request(app)
        .delete(`/comments/${createdComment.id}`)
        .set(bearer(accessToken))
        .expect(HTTP_STATUS.NO_CONTENT);

      await request(app)
        .get(`/comments/${createdComment.id}`)
        .expect(HTTP_STATUS.NOT_FOUND);
    });

    it('should keep other comments after delete', async () => {
      const { accessToken, post } = await createSeedData();
      const firstComment = await createComment(post.id, accessToken);
      const secondComment = await createComment(
        post.id,
        accessToken,
        'This is another comment content',
      );

      await request(app)
        .delete(`/comments/${firstComment.id}`)
        .set(bearer(accessToken))
        .expect(HTTP_STATUS.NO_CONTENT);

      await request(app)
        .get(`/comments/${secondComment.id}`)
        .expect(HTTP_STATUS.OK);
    });

    it('should return 403 when deleting comment of another user', async () => {
      const { accessToken, post } = await createSeedData();
      const createdComment = await createComment(post.id, accessToken);

      await createUser(otherUser);
      const otherAccessToken = await loginUser(otherUser);

      await request(app)
        .delete(`/comments/${createdComment.id}`)
        .set(bearer(otherAccessToken))
        .expect(HTTP_STATUS.FORBIDDEN);

      await request(app)
        .get(`/comments/${createdComment.id}`)
        .expect(HTTP_STATUS.OK);
    });

    it('should return 401 without auth', async () => {
      const { accessToken, post } = await createSeedData();
      const createdComment = await createComment(post.id, accessToken);

      await request(app)
        .delete(`/comments/${createdComment.id}`)
        .expect(HTTP_STATUS.UNAUTHORIZED);
    });

    it('should return 404 for not existing comment', async () => {
      const { accessToken } = await createSeedData();

      await request(app)
        .delete(`/comments/${NON_EXISTING_ID}`)
        .set(bearer(accessToken))
        .expect(HTTP_STATUS.NOT_FOUND);
    });
  });
});
