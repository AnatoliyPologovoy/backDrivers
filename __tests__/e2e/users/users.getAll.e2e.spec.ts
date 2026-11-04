import express from 'express';

import request from 'supertest';
import { setupApp } from '../../../src/setup-app';
import { HTTP_STATUS } from '../../../src/core/constants';
import { runDB, stopDb } from '../../../src/db/mongo.db';
import { SETTINGS } from '../../../src/settings/config';
import {
  User,
  UsersOutData,
} from '../../../src/users/types/user.type';

describe('Users API: GET /users (search, sorting, pagination)', () => {
  const app = express();
  setupApp(app);

  // Basic-токен для admin:qwerty
  const authHeader = {
    Authorization: `Basic ${Buffer.from('admin:qwerty').toString('base64')}`,
  };

  const seedUsers: User[] = [
    {
      login: 'alpha',
      password: 'qwerty123',
      email: 'alpha@example.com',
    },
    {
      login: 'beta',
      password: 'qwerty123',
      email: 'beta@example.com',
    },
    {
      login: 'gamma',
      password: 'qwerty123',
      email: 'gamma@example.com',
    },
  ];

  const createUser = async (user: User) => {
    const res = await request(app)
      .post('/users')
      .set(authHeader)
      .send(user)
      .expect(HTTP_STATUS.CREATED);

    return res.body;
  };

  const createSeedUsers = async () => {
    for (const user of seedUsers) {
      await createUser(user);
      // разводим createdAt, иначе сортировка по умолчанию недетерминирована
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  };

  const getUsers = async (query: Record<string, string | number> = {}) => {
    const res = await request(app)
      .get('/users')
      .set(authHeader)
      .query(query)
      .expect(HTTP_STATUS.OK);

    return res.body as UsersOutData;
  };

  const getLogins = (users: UsersOutData) => users.items.map((u) => u.login);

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

  it('should return empty paginated result for empty collection', async () => {
    const users = await getUsers();

    expect(users).toEqual({
      pagesCount: 0,
      page: 1,
      pageSize: 10,
      totalCount: 0,
      items: [],
    });
  });

  it('should return default pagination and sorting values', async () => {
    await createSeedUsers();

    const users = await getUsers();

    expect(users.page).toBe(1);
    expect(users.pageSize).toBe(10);
    expect(users.totalCount).toBe(3);
    expect(users.pagesCount).toBe(1);
    expect(users.items).toHaveLength(3);
    // sortBy по умолчанию — createdAt (первое поле в SORT_USERS_FIELDS),
    // sortDirection — desc
    expect(getLogins(users)).toEqual(['gamma', 'beta', 'alpha']);
  });

  it('should return users view model without _id and password', async () => {
    await createUser(seedUsers[0]);

    const users = await getUsers();

    expect(users.items[0]).toEqual({
      id: expect.any(String),
      login: 'alpha',
      email: 'alpha@example.com',
      createdAt: expect.any(String),
    });
    expect(users.items[0]).not.toHaveProperty('_id');
    expect(users.items[0]).not.toHaveProperty('password');
  });

  it('should filter users by searchLoginTerm in any position and case insensitive', async () => {
    await createSeedUsers();

    const partialMatch = await getUsers({ searchLoginTerm: 'et' });
    expect(partialMatch.totalCount).toBe(1);
    expect(getLogins(partialMatch)).toEqual(['beta']);

    const caseInsensitive = await getUsers({ searchLoginTerm: 'ALPHA' });
    expect(caseInsensitive.totalCount).toBe(1);
    expect(getLogins(caseInsensitive)).toEqual(['alpha']);
  });

  it('should filter users by searchEmailTerm in any position and case insensitive', async () => {
    await createSeedUsers();

    const partialMatch = await getUsers({ searchEmailTerm: 'beta@' });
    expect(partialMatch.totalCount).toBe(1);
    expect(getLogins(partialMatch)).toEqual(['beta']);

    const caseInsensitive = await getUsers({ searchEmailTerm: 'GAMMA' });
    expect(caseInsensitive.totalCount).toBe(1);
    expect(getLogins(caseInsensitive)).toEqual(['gamma']);
  });

  it('should search by login OR email when both terms are provided', async () => {
    await createUser({
      login: 'Dimych',
      password: 'qwerty123',
      email: 'dimych@gmail.com',
    });
    await createUser({
      login: 'Natalia',
      password: 'qwerty123',
      email: 'kuzyuberdina@gmail.com',
    });
    // не должен попасть: ни логин не содержит 'd', ни email не содержит 'k'
    await createUser({
      login: 'oleg',
      password: 'qwerty123',
      email: 'oleg@example.org',
    });

    const users = await getUsers({
      searchLoginTerm: 'D',
      searchEmailTerm: 'K',
      sortBy: 'login',
      sortDirection: 'asc',
    });

    // Dimych — по логину, Natalia — по email: условия объединяются через ИЛИ,
    // а не сужают выборку через И.
    expect(users.totalCount).toBe(2);
    expect(getLogins(users)).toEqual(['Dimych', 'Natalia']);
  });

  it('should not duplicate users matched by both login and email', async () => {
    await createUser({
      login: 'alex',
      password: 'qwerty123',
      email: 'alex@example.com',
    });

    const users = await getUsers({
      searchLoginTerm: 'alex',
      searchEmailTerm: 'alex',
    });

    expect(users.totalCount).toBe(1);
    expect(getLogins(users)).toEqual(['alex']);
  });

  it('should return empty items when search term matches nothing', async () => {
    await createSeedUsers();

    const users = await getUsers({ searchLoginTerm: 'not-existing-user' });

    expect(users).toEqual({
      pagesCount: 0,
      page: 1,
      pageSize: 10,
      totalCount: 0,
      items: [],
    });
  });

  it('should sort users by login in both directions', async () => {
    await createSeedUsers();

    const asc = await getUsers({ sortBy: 'login', sortDirection: 'asc' });
    expect(getLogins(asc)).toEqual(['alpha', 'beta', 'gamma']);

    const desc = await getUsers({ sortBy: 'login', sortDirection: 'desc' });
    expect(getLogins(desc)).toEqual(['gamma', 'beta', 'alpha']);
  });

  it('should sort users by email in both directions', async () => {
    await createSeedUsers();

    const asc = await getUsers({ sortBy: 'email', sortDirection: 'asc' });
    expect(asc.items.map((u) => u.email)).toEqual([
      'alpha@example.com',
      'beta@example.com',
      'gamma@example.com',
    ]);

    const desc = await getUsers({ sortBy: 'email', sortDirection: 'desc' });
    expect(desc.items.map((u) => u.email)).toEqual([
      'gamma@example.com',
      'beta@example.com',
      'alpha@example.com',
    ]);
  });

  it('should sort users by createdAt with respect to sortDirection', async () => {
    await createSeedUsers();

    const desc = await getUsers({ sortBy: 'createdAt', sortDirection: 'desc' });
    expect(getLogins(desc)).toEqual(['gamma', 'beta', 'alpha']);

    const asc = await getUsers({ sortBy: 'createdAt', sortDirection: 'asc' });
    expect(getLogins(asc)).toEqual(['alpha', 'beta', 'gamma']);
  });

  it('should paginate users by pageSize and pageNumber', async () => {
    await createSeedUsers();

    const firstPage = await getUsers({
      sortBy: 'login',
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
    expect(getLogins(firstPage)).toEqual(['alpha', 'beta']);

    const secondPage = await getUsers({
      sortBy: 'login',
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
    expect(getLogins(secondPage)).toEqual(['gamma']);
  });

  it('should return empty items for pageNumber out of range', async () => {
    await createSeedUsers();

    const users = await getUsers({ pageSize: 2, pageNumber: 5 });

    expect(users).toEqual({
      pagesCount: 2,
      page: 5,
      pageSize: 2,
      totalCount: 3,
      items: [],
    });
  });

  it('should apply search, sorting and pagination together', async () => {
    await createSeedUsers();
    await createUser({
      login: 'delta',
      password: 'qwerty123',
      email: 'delta@example.com',
    });

    const users = await getUsers({
      searchLoginTerm: 'a',
      sortBy: 'login',
      sortDirection: 'asc',
      pageSize: 2,
      pageNumber: 2,
    });

    expect(users).toMatchObject({
      pagesCount: 2,
      page: 2,
      pageSize: 2,
      totalCount: 4,
    });
    expect(getLogins(users)).toEqual(['delta', 'gamma']);
  });

  it('should return 400 for invalid pageNumber; GET /users?pageNumber=0', async () => {
    const res = await request(app)
      .get('/users')
      .set(authHeader)
      .query({ pageNumber: 0 })
      .expect(HTTP_STATUS.BAD_REQUEST);

    expect(res.body.errorsMessages[0].field).toMatch('pageNumber');
  });

  it('should return 400 for non numeric pageNumber; GET /users?pageNumber=abc', async () => {
    const res = await request(app)
      .get('/users')
      .set(authHeader)
      .query({ pageNumber: 'abc' })
      .expect(HTTP_STATUS.BAD_REQUEST);

    expect(res.body.errorsMessages[0].field).toMatch('pageNumber');
  });

  it('should return 400 for invalid pageSize; GET /users?pageSize=0', async () => {
    const res = await request(app)
      .get('/users')
      .set(authHeader)
      .query({ pageSize: 0 })
      .expect(HTTP_STATUS.BAD_REQUEST);

    expect(res.body.errorsMessages[0].field).toMatch('pageSize');
  });

  it('should return 400 for too big pageSize; GET /users?pageSize=101', async () => {
    const res = await request(app)
      .get('/users')
      .set(authHeader)
      .query({ pageSize: 101 })
      .expect(HTTP_STATUS.BAD_REQUEST);

    expect(res.body.errorsMessages[0].field).toMatch('pageSize');
  });

  it('should return 400 for invalid sortDirection; GET /users?sortDirection=wrong', async () => {
    const res = await request(app)
      .get('/users')
      .set(authHeader)
      .query({ sortDirection: 'wrong' })
      .expect(HTTP_STATUS.BAD_REQUEST);

    expect(res.body.errorsMessages[0].field).toMatch('sortDirection');
  });

  it('should return 400 for invalid sortBy; GET /users?sortBy=wrong', async () => {
    const res = await request(app)
      .get('/users')
      .set(authHeader)
      .query({ sortBy: 'wrong' })
      .expect(HTTP_STATUS.BAD_REQUEST);

    expect(res.body.errorsMessages[0].field).toMatch('sortBy');
  });
});
