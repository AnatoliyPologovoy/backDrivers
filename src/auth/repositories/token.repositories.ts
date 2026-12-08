import { tokensCollection } from '../../db/collections';
import { ObjectId, WithId } from 'mongodb';
import { Token } from '../types/types';

export const tokenRepositories = {
  async create(token: Token) {
    const insertResult = await tokensCollection.insertOne(token);
    return insertResult.insertedId;
  },

  async get(token: string) {
    const insertResult = await tokensCollection.findOne({ token });
    return insertResult;
  },

  // async getBlog(id: string) {
  //   return blogsCollection.findOne({ _id: new ObjectId(id) });
  // },
  //
  // async updateBlog(id: string, blog: Omit<Blog, 'createdAt'>) {
  //   const result = await blogsCollection.updateOne(
  //     { _id: new ObjectId(id) },
  //     { $set: blog },
  //   );
  //   return result.modifiedCount > 0;
  // },

  // async deleteBlog(id: string) {
  //   const result = await blogsCollection.deleteOne({ _id: new ObjectId(id) });
  //   return result.deletedCount > 0;
  // },
};
