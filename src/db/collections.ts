import { Collection, Db } from 'mongodb';
import { Blog } from '../blogs/types/blog';
import { Post } from '../post/types/post';
import { UserRepo } from '../users/types/user.type';
import { Comment } from '../comments/types/comment';

export const BLOGS_COLLECTION_NAME = 'blogs';
export const POSTS_COLLECTION_NAME = 'posts';
export const USER_COLLECTION_NAME = 'user';
export const COMMENTS_COLLECTION_NAME = 'comments';

// Коллекция инициализируется один раз в initCollections() после подключения к БД.
// До этого момента она undefined, поэтому обращаться к ней можно только после runDB().
export let blogsCollection: Collection<Blog>;
export let postsCollection: Collection<Post>;
export let userCollection: Collection<UserRepo>;
export let commentsCollection: Collection<Comment>;

// Создаём объект коллекции из подключённой базы.
export function initCollections(db: Db): void {
  blogsCollection = db.collection<Blog>(BLOGS_COLLECTION_NAME);
  postsCollection = db.collection<Post>(POSTS_COLLECTION_NAME);
  userCollection = db.collection<UserRepo>(USER_COLLECTION_NAME);
  commentsCollection = db.collection<Comment>(COMMENTS_COLLECTION_NAME);
}
