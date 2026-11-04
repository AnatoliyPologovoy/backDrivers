import express from 'express';
import { HTTP_STATUS } from '../../../core/constants';
import {
  blogsCollection,
  postsCollection,
  userCollection,
} from '../../../db/collections';

export const testingRouter = express.Router({});

testingRouter.delete('/all-data', async (req, res) => {
  try {
    await blogsCollection.deleteMany({});
    await postsCollection.deleteMany({});
    await userCollection.deleteMany({});
    res.sendStatus(HTTP_STATUS.NO_CONTENT);
  } catch {
    res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
});
