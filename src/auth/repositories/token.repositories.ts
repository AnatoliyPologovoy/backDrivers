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

  async getAll(filter: Record<string, any>) {
    const result = await tokensCollection.find(filter).toArray();
    return result;
  },

  async updateIat(deviceId: string, iat: Date, newIat: Date) {
    const updateResult = await tokensCollection.updateOne(
      { deviceId, iat },
      { $set: { iat: newIat, lastActiveDate: newIat } },
    );
    return updateResult.modifiedCount > 0;
  },

  async getById(deviceId: string) {
    return tokensCollection.findOne({ deviceId });
  },

  async deleteByDeviceId(deviceId: string) {
    const result = await tokensCollection.deleteOne({ deviceId });
    return result.deletedCount > 0;
  },

  async deleteAllByUser(userId: string) {
    const result = await tokensCollection.deleteMany({ userId });
    return result.deletedCount > 0;
  },

  async deleteAllByUserExceptDevice(userId: string, deviceId: string) {
    const result = await tokensCollection.deleteMany({
      userId,
      deviceId: { $ne: deviceId },
    });
    return result.deletedCount > 0;
  },
};
