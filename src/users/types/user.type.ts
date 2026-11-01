export type User = {
  login: string;
  password: string;
  email: string;
};

export type UserRepo = User & { createdAt: Date };
