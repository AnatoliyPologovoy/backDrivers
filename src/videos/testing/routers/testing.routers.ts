import express from 'express';
import { HTTP_STATUS } from '../../../core/constants';
import {
  apiLogsCollection,
  blogsCollection,
  commentsCollection,
  postsCollection,
  tokensCollection,
  userCollection,
} from '../../../db/collections';

export const testingRouter = express.Router({});

testingRouter.delete('/all-data', async (req, res) => {
  try {
    await blogsCollection.deleteMany({});
    await postsCollection.deleteMany({});
    await userCollection.deleteMany({});
    await commentsCollection.deleteMany({});
    await tokensCollection.deleteMany({});
    await apiLogsCollection.deleteMany({});
    res.sendStatus(HTTP_STATUS.NO_CONTENT);
  } catch {
    res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
});
