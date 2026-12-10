import { tokensCollection } from '../../db/collections';
import { TokenDB } from '../types/types';

export const tokenRepositories = {
  async create(token: TokenDB) {
    const insertResult = await tokensCollection.insertOne(token);
    return insertResult.insertedId;
  },

  async get(filter: Record<string, any>) {
    const insertResult = await tokensCollection.findOne(filter);
    return insertResult;
  },

  async updateIat(deviceId: string, iat: Date, newIat: Date) {
    const updateResult = await tokensCollection.updateOne(
      { deviceId, iat },
      { iat: newIat },
    );
    return updateResult.modifiedCount > 0;
  },

  async deleteByDeviceId(deviceId: string) {
    const result = await tokensCollection.deleteOne({ deviceId });
    return result.deletedCount > 0;
  },
};
