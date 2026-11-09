export type Comment = {
  content: string;
  commentatorInfo: {
    userId: string;
    userLogin: string;
  };
  createdAt: Date;
  postId: string;
};

export type CommentView = Omit<Comment, 'postId'> & { id: string };
