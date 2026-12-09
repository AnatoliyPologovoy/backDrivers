import { tokensCollection } from '../../db/collections';
import { ObjectId, WithId } from 'mongodb';
import { Token } from '../types/types';

export const tokenRepositories = {
  async create(token: Token) {
    const insertResult = await tokensCollection.insertOne(token);
    return insertResult.insertedId;
  },

  async get(id: string) {
    const insertResult = await tokensCollection.findOne({
      _id: new ObjectId(id),
    });
    return insertResult;
  },

  async delete(id: string) {
    const result = await tokensCollection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  },
};
