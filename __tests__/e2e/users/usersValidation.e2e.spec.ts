import express from 'express';

import request from 'supertest';
import { setupApp } from '../../../src/setup-app';
import { HTTP_STATUS } from '../../../src/core/constants';
import { runDB, stopDb } from '../../../src/db/mongo.db';
import { SETTINGS } from '../../../src/settings/config';
import { User } from '../../../src/users/types/user.type';

describe('Users validation API', () => {
  const app = express();
  setupApp(app);

  // Basic-токен для admin:qwerty
  const authHeader = {
    Authorization: `Basic ${Buffer.from('admin:qwerty').toString('base64')}`,
  };

  const mockUser: User = {
    login: 'tolix',
    password: 'qwerty123',
    email: 'tolix@example.com',
  };

  const postUser = (body: Record<string, unknown>) =>
    request(app).post('/users').set(authHeader).send(body);

  const expectFieldError = (
    res: request.Response,
    field: string,
  ): void => {
    expect(res.body.errorsMessages).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field, message: expect.any(String) }),
      ]),
    );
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

  it('should create user with valid body', async () => {
    await postUser(mockUser).expect(HTTP_STATUS.CREATED);
  });

  it('should return 400 when login is missing', async () => {
    const { login, ...body } = mockUser;

    const res = await postUser(body).expect(HTTP_STATUS.BAD_REQUEST);

    expectFieldError(res, 'login');
  });

  it('should return 400 when login is too short', async () => {
    const res = await postUser({ ...mockUser, login: 'ab' }).expect(
      HTTP_STATUS.BAD_REQUEST,
    );

    expectFieldError(res, 'login');
  });

  it('should return 400 when login is too long', async () => {
    const res = await postUser({ ...mockUser, login: 'abcdefghijk' }).expect(
      HTTP_STATUS.BAD_REQUEST,
    );

    expectFieldError(res, 'login');
  });

  it('should return 400 when login contains forbidden characters', async () => {
    const res = await postUser({ ...mockUser, login: 'toli x!' }).expect(
      HTTP_STATUS.BAD_REQUEST,
    );

    expectFieldError(res, 'login');
  });

  it('should accept login with allowed special characters', async () => {
    await postUser({ ...mockUser, login: 'tol_ix-1' }).expect(
      HTTP_STATUS.CREATED,
    );
  });

  it('should return 400 when password is missing', async () => {
    const { password, ...body } = mockUser;

    const res = await postUser(body).expect(HTTP_STATUS.BAD_REQUEST);

    expectFieldError(res, 'password');
  });

  it('should return 400 when password is too short', async () => {
    const res = await postUser({ ...mockUser, password: '12345' }).expect(
      HTTP_STATUS.BAD_REQUEST,
    );

    expectFieldError(res, 'password');
  });

  it('should return 400 when password is too long', async () => {
    const res = await postUser({
      ...mockUser,
      password: 'a'.repeat(21),
    }).expect(HTTP_STATUS.BAD_REQUEST);

    expectFieldError(res, 'password');
  });

  it('should return 400 when email is missing', async () => {
    const { email, ...body } = mockUser;

    const res = await postUser(body).expect(HTTP_STATUS.BAD_REQUEST);

    expectFieldError(res, 'email');
  });

  it('should return 400 when email is invalid', async () => {
    const res = await postUser({
      ...mockUser,
      email: 'not-an-email',
    }).expect(HTTP_STATUS.BAD_REQUEST);

    expectFieldError(res, 'email');
  });

  it('should return errors for all invalid fields at once', async () => {
    const res = await postUser({
      login: 'a',
      password: '1',
      email: 'wrong',
    }).expect(HTTP_STATUS.BAD_REQUEST);

    expectFieldError(res, 'login');
    expectFieldError(res, 'password');
    expectFieldError(res, 'email');
  });

  it('should not create user when validation failed', async () => {
    await postUser({ ...mockUser, email: 'wrong' }).expect(
      HTTP_STATUS.BAD_REQUEST,
    );

    const res = await request(app)
      .get('/users')
      .set(authHeader)
      .expect(HTTP_STATUS.OK);

    expect(res.body.totalCount).toBe(0);
  });

  it('should return 400 for invalid id on DELETE; DELETE /users/:id', async () => {
    const res = await request(app)
      .delete('/users/123')
      .set(authHeader)
      .expect(HTTP_STATUS.BAD_REQUEST);

    expectFieldError(res, 'id');
  });
});
