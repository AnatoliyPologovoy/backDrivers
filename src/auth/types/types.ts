export type Login = {
  loginOrEmail: string;
  password: string;
};

export type IdType = { id: string };

export type Token = { token: string; expirationDate: Date };

export type RefreshTokenPayload = { tokenId: string; userId: string };
