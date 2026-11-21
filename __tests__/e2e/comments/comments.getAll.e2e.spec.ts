import express from 'express';

import request from 'supertest';
import { setupApp } from '../../../src/setup-app';
import { HTTP_STATUS } from '../../../src/core/constants';
import { runDB, stopDb } from '../../../src/db/mongo.db';
import { SETTINGS } from '../../../src/settings/config';
import { User } from '../../../src/users/types/user.type';
import { BlogInput } from '../../../src/blogs/types/blog.input.dto';
import { PostInput } from '../../../src/post/types/post.input.dto';
import { CommentOutData } from '../../../src/comments/types/comment.output';
import { CommentView } from '../../../src/comments/types/comment';

describe('Comments API: GET /posts/:id/comments (sorting, pagination)', () => {
  const app = express();
  setupApp(app);

  // Basic-токен для admin:qwerty
  const authHeader = {
    Authorization: `Basic ${Buffer.from('admin:qwerty').toString('base64')}`,
  };

  // Валидный ObjectId, которого заведомо нет в коллекции
  const NON_EXISTING_ID = 'aaaaaaaaaaaaaaaaaaaaaaaa';

  const mockBlog: BlogInput = {
    name: 'comment blog',
    description: 'blog for comments',
    websiteUrl: 'https://comments.com',
  };

  // Пост создаётся на сервере, поэтому createdAt и blogId в теле не нужны
  type SeedPost = Omit<PostInput, 'createdAt' | 'blogId'>;

  const seedPosts: Record<string, SeedPost> = {
    alpha: {
      title: 'alpha post',
      shortDescription: 'first post for comments',
      content: 'alpha post content',
    },
    beta: {
      title: 'beta post',
      shortDescription: 'second post for comments',
      content: 'beta post content',
    },
  };

  const authorUser: User = {
    login: 'author',
    password: 'qwerty123',
    email: 'author@example.com',
  };

  const seedContents = {
    alpha: 'alpha comment content for sorting',
    beta: 'beta comment content for sorting',
    gamma: 'gamma comment content for sorting',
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

  const createPost = async (post: SeedPost) => {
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
    content: string,
  ) => {
    const res = await request(app)
      .post(`/posts/${postId}/comments`)
      .set({ Authorization: `Bearer ${accessToken}` })
      .send({ content })
      .expect(HTTP_STATUS.CREATED);

    return res.body as CommentView;
  };

  // Готовит автора и пост, возвращает всё нужное для сценариев
  const createSeedData = async () => {
    await createUser(authorUser);
    const accessToken = await loginUser(authorUser);
    const post = await createPost(seedPosts.alpha);

    return { accessToken, post };
  };

  const createSeedComments = async (postId: string, accessToken: string) => {
    for (const content of Object.values(seedContents)) {
      await createComment(postId, accessToken, content);
      // разводим createdAt, иначе сортировка по createdAt недетерминирована
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  };

  const getComments = async (
    postId: string,
    query: Record<string, string | number> = {},
  ) => {
    const res = await request(app)
      .get(`/posts/${postId}/comments`)
      .query(query)
      .expect(HTTP_STATUS.OK);

    return res.body as CommentOutData;
  };

  const getContents = (comments: CommentOutData) =>
    comments.items.map((c) => c.content);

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

  it('should return empty paginated result for post without comments', async () => {
    const { post } = await createSeedData();

    const comments = await getComments(post.id);

    expect(comments).toEqual({
      pagesCount: 0,
      page: 1,
      pageSize: 10,
      totalCount: 0,
      items: [],
    });
  });

  it('should return default pagination and sorting values', async () => {
    const { accessToken, post } = await createSeedData();
    await createSeedComments(post.id, accessToken);

    const comments = await getComments(post.id);

    expect(comments.page).toBe(1);
    expect(comments.pageSize).toBe(10);
    expect(comments.totalCount).toBe(3);
    expect(comments.pagesCount).toBe(1);
    expect(comments.items).toHaveLength(3);
    // sortBy по умолчанию — createdAt, sortDirection — desc
    expect(getContents(comments)).toEqual([
      seedContents.gamma,
      seedContents.beta,
      seedContents.alpha,
    ]);
  });

  it('should return comments view model without _id and postId', async () => {
    const { accessToken, post } = await createSeedData();
    const createdComment = await createComment(
      post.id,
      accessToken,
      seedContents.alpha,
    );

    const comments = await getComments(post.id);

    expect(comments.items[0]).toEqual({
      id: createdComment.id,
      content: seedContents.alpha,
      createdAt: expect.any(String),
      commentatorInfo: {
        userId: expect.any(String),
        userLogin: authorUser.login,
      },
    });
    expect(comments.items[0]).not.toHaveProperty('_id');
    expect(comments.items[0]).not.toHaveProperty('postId');
  });

  it('should return only comments of requested post', async () => {
    const { accessToken, post } = await createSeedData();
    const anotherPost = await createPost(seedPosts.beta);

    await createComment(post.id, accessToken, seedContents.alpha);
    await createComment(anotherPost.id, accessToken, seedContents.beta);
    await createComment(anotherPost.id, accessToken, seedContents.gamma);

    const firstPostComments = await getComments(post.id);
    expect(firstPostComments.totalCount).toBe(1);
    expect(getContents(firstPostComments)).toEqual([seedContents.alpha]);

    const secondPostComments = await getComments(anotherPost.id);
    expect(secondPostComments.totalCount).toBe(2);
    expect(getContents(secondPostComments)).toEqual([
      seedContents.gamma,
      seedContents.beta,
    ]);
  });

  it('should sort comments by content in both directions', async () => {
    const { accessToken, post } = await createSeedData();
    await createSeedComments(post.id, accessToken);

    const asc = await getComments(post.id, {
      sortBy: 'content',
      sortDirection: 'asc',
    });
    expect(getContents(asc)).toEqual([
      seedContents.alpha,
      seedContents.beta,
      seedContents.gamma,
    ]);

    const desc = await getComments(post.id, {
      sortBy: 'content',
      sortDirection: 'desc',
    });
    expect(getContents(desc)).toEqual([
      seedContents.gamma,
      seedContents.beta,
      seedContents.alpha,
    ]);
  });

  it('should sort comments by createdAt with respect to sortDirection', async () => {
    const { accessToken, post } = await createSeedData();
    await createSeedComments(post.id, accessToken);

    const desc = await getComments(post.id, {
      sortBy: 'createdAt',
      sortDirection: 'desc',
    });
    expect(getContents(desc)).toEqual([
      seedContents.gamma,
      seedContents.beta,
      seedContents.alpha,
    ]);

    const asc = await getComments(post.id, {
      sortBy: 'createdAt',
      sortDirection: 'asc',
    });
    expect(getContents(asc)).toEqual([
      seedContents.alpha,
      seedContents.beta,
      seedContents.gamma,
    ]);
  });

  it('should paginate comments by pageSize and pageNumber', async () => {
    const { accessToken, post } = await createSeedData();
    await createSeedComments(post.id, accessToken);

    const firstPage = await getComments(post.id, {
      sortBy: 'content',
      sortDirection: 'asc',
      pageSize: 2,
      pageNumber: 1,
    });

    expect(firstPage).toMatchObject({
      pagesCount: 2,
      page: 1,
      pageSize: 2,
      totalCount: 3,
    });
    expect(getContents(firstPage)).toEqual([
      seedContents.alpha,
      seedContents.beta,
    ]);

    const secondPage = await getComments(post.id, {
      sortBy: 'content',
      sortDirection: 'asc',
      pageSize: 2,
      pageNumber: 2,
    });

    expect(secondPage).toMatchObject({
      pagesCount: 2,
      page: 2,
      pageSize: 2,
      totalCount: 3,
    });
    expect(getContents(secondPage)).toEqual([seedContents.gamma]);
  });

  it('should return empty items for pageNumber out of range', async () => {
    const { accessToken, post } = await createSeedData();
    await createSeedComments(post.id, accessToken);

    const comments = await getComments(post.id, {
      pageSize: 2,
      pageNumber: 5,
    });

    expect(comments).toEqual({
      pagesCount: 2,
      page: 5,
      pageSize: 2,
      totalCount: 3,
      items: [],
    });
  });

  it('should return 404 for not existing post', async () => {
    await request(app)
      .get(`/posts/${NON_EXISTING_ID}/comments`)
      .expect(HTTP_STATUS.NOT_FOUND);
  });

  it('should return 400 for invalid post id', async () => {
    const res = await request(app)
      .get('/posts/not-an-object-id/comments')
      .expect(HTTP_STATUS.BAD_REQUEST);

    expect(res.body.errorsMessages[0].field).toBe('id');
  });

  it('should return 400 for invalid pageNumber', async () => {
    const { post } = await createSeedData();

    const res = await request(app)
      .get(`/posts/${post.id}/comments`)
      .query({ pageNumber: 0 })
      .expect(HTTP_STATUS.BAD_REQUEST);

    expect(res.body.errorsMessages[0].field).toMatch('pageNumber');
  });

  it('should return 400 for too big pageSize', async () => {
    const { post } = await createSeedData();

    const res = await request(app)
      .get(`/posts/${post.id}/comments`)
      .query({ pageSize: 101 })
      .expect(HTTP_STATUS.BAD_REQUEST);

    expect(res.body.errorsMessages[0].field).toMatch('pageSize');
  });

  it('should return 400 for invalid sortDirection', async () => {
    const { post } = await createSeedData();

    const res = await request(app)
      .get(`/posts/${post.id}/comments`)
      .query({ sortDirection: 'wrong' })
      .expect(HTTP_STATUS.BAD_REQUEST);

    expect(res.body.errorsMessages[0].field).toMatch('sortDirection');
  });

  it('should return 400 for invalid sortBy', async () => {
    const { post } = await createSeedData();

    const res = await request(app)
      .get(`/posts/${post.id}/comments`)
      .query({ sortBy: 'wrong' })
      .expect(HTTP_STATUS.BAD_REQUEST);

    expect(res.body.errorsMessages[0].field).toMatch('sortBy');
  });
});
