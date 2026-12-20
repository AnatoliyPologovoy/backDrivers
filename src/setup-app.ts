import express, { Express } from 'express';
import cookieParser from 'cookie-parser';
import { getClientIp } from 'get-client-ip';
import { HTTP_STATUS } from './core/constants';
import { apiLogMiddleware } from './core/middlewares/api-log.middleware';
import { videosRouter } from './videos/routers/videos.routers';
import { testingRouter } from './videos/testing/routers/testing.routers';
import { blogsRouters } from './blogs/routers/blogs.routers';
import { postsRouter } from './post/routers/posts.routers';
import { userRouter } from './users/routers/user.routers';
import { authRouter } from './auth/routers/auth.routers';
import { commentsRouter } from './comments/routers/comments.routers';
import { securityDevices } from './auth/routers/securityDevices.routers';

export const setupApp = (app: Express) => {
  app.use(express.json()); // middleware для парсинга JSON в теле запроса
  app.use(cookieParser());
  app.use(getClientIp);
  app.use(apiLogMiddleware);
  // основной роут
  app.get('/', (req, res) => {
    res.status(HTTP_STATUS.OK).send('Hello world!');
  });

  app.use('/videos', videosRouter);
  app.use('/testing', testingRouter);
  app.use('/blogs', blogsRouters);
  app.use('/posts', postsRouter);
  app.use('/users', userRouter);
  app.use('/auth', authRouter);
  app.use('/comments', commentsRouter);
  app.use('/security/devices', securityDevices);

  return app;
};
