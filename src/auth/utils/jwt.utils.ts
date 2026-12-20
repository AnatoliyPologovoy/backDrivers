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
    // iat в JWT хранится в секундах, а iatMs сохраняет миллисекунды:
    // по нему токен сверяется с записью в БД, поэтому ротация работает
    // даже если два токена выданы в одну секунду.
    return jwt.sign(
      {
        userId: payload.userId,
        deviceId: payload.deviceId,
        iat: Math.floor(payload.iat.getTime() / 1000),
        iatMs: payload.iat.getTime(),
      },
      SETTINGS.AC_KEY,
      {
        expiresIn: SETTINGS.REFRESH_TOKEN_TIME,
      },
    );
  },

  async verifyRefreshToken(token: string): Promise<RefreshTokenPayload | null> {
    try {
      const payload = jwt.verify(token, SETTINGS.AC_KEY) as unknown as {
        userId: string;
        deviceId: string;
        iat: number;
        iatMs?: number;
      };
      return {
        userId: payload.userId,
        deviceId: payload.deviceId,
        iat: new Date(payload.iatMs ?? payload.iat * 1000),
      };
    } catch (error) {
      console.error('Refresh token verify some error');
      return null;
    }
  },
};
