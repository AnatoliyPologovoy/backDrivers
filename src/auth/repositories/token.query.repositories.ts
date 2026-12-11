import { tokensCollection } from '../../db/collections';
import { TokenDB } from '../types/types';
import { mapToDevices } from '../mappers/devices';

export const tokenQueryRepositories = {
  async getAll(userId: string) {
    const result = await tokensCollection.find({ userId }).toArray();
    return mapToDevices(result);
  },
};
