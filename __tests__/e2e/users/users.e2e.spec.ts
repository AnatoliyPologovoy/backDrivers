import express from 'express';

import request from 'supertest';
import { setupApp } from '../../../src/setup-app';
import { HTTP_STATUS } from '../../../src/core/constants';
import { runDB, stopDb } from '../../../src/db/mongo.db';
import { SETTINGS } from '../../../src/settings/config';
import { User } from '../../../src/users/types/user.type';

describe('Users API', () => {
  const app = express();
  setupApp(app);

  // Basic-токен для admin:qwerty
  const authHeader = {
    Authorization: `Basic ${Buffer.from('admin:qwerty').toString('base64')}`,
  };

  // Валидный ObjectId, которого заведомо нет в коллекции
  const NON_EXISTING_ID = 'aaaaaaaaaaaaaaaaaaaaaaaa';

  const mockUser: User = {
    login: 'tolix',
    password: 'qwerty123',
    email: 'tolix@example.com',
  };

  const createUser = async (user: User = mockUser) => {
    const res = await request(app)
      .post('/users')
      .set(authHeader)
      .send(user)
      .expect(HTTP_STATUS.CREATED);

    return res.body;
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

  describe('authorization', () => {
    it('should return 401 for GET /users without auth', async () => {
      await request(app).get('/users').expect(HTTP_STATUS.UNAUTHORIZED);
    });

    it('should return 401 for POST /users without auth', async () => {
      await request(app)
        .post('/users')
        .send(mockUser)
        .expect(HTTP_STATUS.UNAUTHORIZED);
    });

    it('should return 401 for DELETE /users/:id without auth', async () => {
      const user = await createUser();

      await request(app)
        .delete(`/users/${user.id}`)
        .expect(HTTP_STATUS.UNAUTHORIZED);
    });

    it('should return 401 for invalid credentials', async () => {
      const wrongAuth = {
        Authorization: `Basic ${Buffer.from('admin:wrong').toString('base64')}`,
      };

      await request(app)
        .get('/users')
        .set(wrongAuth)
        .expect(HTTP_STATUS.UNAUTHORIZED);
    });
  });

  describe('POST /users', () => {
    it('should create user and return view model', async () => {
      const res = await request(app)
        .post('/users')
        .set(authHeader)
        .send(mockUser)
        .expect(HTTP_STATUS.CREATED);

      expect(res.body).toEqual({
        id: expect.any(String),
        login: mockUser.login,
        email: mockUser.email,
        createdAt: expect.any(String),
      });
      expect(res.body).not.toHaveProperty('password');
      expect(res.body).not.toHaveProperty('_id');
    });

    it('should return 400 when login is already taken', async () => {
      await createUser();

      const res = await request(app)
        .post('/users')
        .set(authHeader)
        .send({ ...mockUser, email: 'other@example.com' })
        .expect(HTTP_STATUS.BAD_REQUEST);

      expect(res.body.errorsMessages.length).toBeGreaterThan(0);
    });

    it('should return 400 when email is already taken', async () => {
      await createUser();

      const res = await request(app)
        .post('/users')
        .set(authHeader)
        .send({ ...mockUser, login: 'other' })
        .expect(HTTP_STATUS.BAD_REQUEST);

      expect(res.body.errorsMessages.length).toBeGreaterThan(0);
    });

    it('should allow creating several users with different credentials', async () => {
      await createUser();
      await createUser({
        login: 'second',
        password: 'qwerty123',
        email: 'second@example.com',
      });

      const res = await request(app)
        .get('/users')
        .set(authHeader)
        .expect(HTTP_STATUS.OK);

      expect(res.body.totalCount).toBe(2);
    });
  });

  describe('DELETE /users/:id', () => {
    it('should delete user by id and return 404 on repeated delete', async () => {
      const user = await createUser();

      await request(app)
        .delete(`/users/${user.id}`)
        .set(authHeader)
        .expect(HTTP_STATUS.NO_CONTENT);

      await request(app)
        .delete(`/users/${user.id}`)
        .set(authHeader)
        .expect(HTTP_STATUS.NOT_FOUND);
    });

    it('should return 404 when user does not exist', async () => {
      await request(app)
        .delete(`/users/${NON_EXISTING_ID}`)
        .set(authHeader)
        .expect(HTTP_STATUS.NOT_FOUND);
    });

    it('should return 400 for invalid id', async () => {
      const res = await request(app)
        .delete('/users/not-an-object-id')
        .set(authHeader)
        .expect(HTTP_STATUS.BAD_REQUEST);

      expect(res.body.errorsMessages[0].field).toBe('id');
    });

    it('should remove deleted user from the collection', async () => {
      const user = await createUser();

      await request(app)
        .delete(`/users/${user.id}`)
        .set(authHeader)
        .expect(HTTP_STATUS.NO_CONTENT);

      const res = await request(app)
        .get('/users')
        .set(authHeader)
        .expect(HTTP_STATUS.OK);

      expect(res.body.totalCount).toBe(0);
      expect(res.body.items).toEqual([]);
    });
  });
});