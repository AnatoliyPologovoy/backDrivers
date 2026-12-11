export type Login = {
  loginOrEmail: string;
  password: string;
};

export type IdType = { id: string };

export type TokenDB = {
  // token: string;
  expirationDate: Date;
  userId: string;
  deviceId: string;
  iat: Date; //issued at - дата выдачи
  ip: string;
};

export type RefreshTokenPayload = {
  // tokenId: string;
  userId: string;
  deviceId: string;
  iat: Date;
};

export type DeviceOutput = {
  ip: string;
  title: string;
  lastActiveDate: string;
  deviceId: string;
};
