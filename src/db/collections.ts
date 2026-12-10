import { Collection, Db } from 'mongodb';
import { Blog } from '../blogs/types/blog';
import { Post } from '../post/types/post';
import { UserRepo } from '../users/types/user.type';
import { Comment } from '../comments/types/comment';
import { TokenDB } from '../auth/types/types';

export const BLOGS_COLLECTION_NAME = 'blogs';
export const POSTS_COLLECTION_NAME = 'posts';
export const USER_COLLECTION_NAME = 'user';
export const COMMENTS_COLLECTION_NAME = 'comments';
export const TOKENS_NAME = 'tokens';

// Коллекция инициализируется один раз в initCollections() после подключения к БД.
// До этого момента она undefined, поэтому обращаться к ней можно только после runDB().
export let blogsCollection: Collection<Blog>;
export let postsCollection: Collection<Post>;
export let userCollection: Collection<UserRepo>;
export let commentsCollection: Collection<Comment>;
export let tokensCollection: Collection<TokenDB>;

// Создаём объект коллекции из подключённой базы.
export function initCollections(db: Db): void {
  blogsCollection = db.collection<Blog>(BLOGS_COLLECTION_NAME);
  postsCollection = db.collection<Post>(POSTS_COLLECTION_NAME);
  userCollection = db.collection<UserRepo>(USER_COLLECTION_NAME);
  commentsCollection = db.collection<Comment>(COMMENTS_COLLECTION_NAME);
  tokensCollection = db.collection<TokenDB>(TOKENS_NAME);
}

export async function setupCollections(): Promise<void> {
  await tokensCollection.createIndex(
    { expirationDate: 1 },
    { expireAfterSeconds: 60 * 60 },
  );
}
