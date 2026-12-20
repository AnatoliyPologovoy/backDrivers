import { apiLogsCollection } from '../../db/collections';
import { ApiLog } from '../types/api-log.types';

export const apiLogsRepositories = {
  async add(event: ApiLog) {
    const result = await apiLogsCollection.insertOne(event);
  },

  async getByTime(filter: ApiLog) {
    const result = await apiLogsCollection
      .find({
        ip: filter.ip,
        url: filter.url,
        date: { $gte: filter.date },
      })
      .toArray();

    return result;
  },
};
