import jwt from 'jsonwebtoken';
import { SETTINGS } from '../../settings/config';
import { RefreshTokenPayload } from '../types/types';

export const jwtService = {
  async createToken(userId: string): Promise<string> {
    return jwt.sign({ userId }, SETTINGS.AC_KEY, {
      expiresIn: SETTINGS.AC_TIME,
    });
  },
  async decodeToken(token: string): Promise<any> {
    try {
      return jwt.decode(token);
    } catch (e: unknown) {
      console.error("Can't decode token", e);
      return null;
    }
  },
  async verifyToken(token: string): Promise<{ userId: string } | null> {
    try {
      return jwt.verify(token, SETTINGS.AC_KEY) as { userId: string };
    } catch (error) {
      console.error('Token verify some error');
      return null;
    }
  },

  async createRefreshToken(payload: RefreshTokenPayload): Promise<string> {
    return jwt.sign(payload, SETTINGS.AC_KEY, {
      expiresIn: SETTINGS.REFRESH_TOKEN_TIME,
    });
  },

  async verifyRefreshToken(token: string): Promise<RefreshTokenPayload | null> {
    try {
      return jwt.verify(
        token,
        SETTINGS.AC_KEY,
      ) as unknown as RefreshTokenPayload;
    } catch (error) {
      console.error('Refresh token verify some error');
      return null;
    }
  },
};
