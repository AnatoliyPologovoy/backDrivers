import { ResultObject } from '../../core/ResultObject/ResultObject';
import { HTTP_STATUS } from '../../core/constants';
import { isBefore } from 'date-fns';
import { tokenRepositories } from '../repositories/token.repositories';
import { hashing } from '../utils/hashing.utils';
import { randomUUID } from 'node:crypto';
import { jwtService } from '../utils/jwt.utils';
import { ObjectId } from 'mongodb';
import { add } from 'date-fns';
import { Response } from 'express';

export const tokenService = {
  async setRefreshToken(userId: string, ip: string, title: string) {
    const deviceId = randomUUID();
    const iat = new Date();
    const token = await jwtService.createRefreshToken({
      userId,
      deviceId,
      iat,
    });

    const tokenData = {
      expirationDate: add(new Date(), {
        seconds: 20,
      }),
      deviceId,
      userId,
      iat,
      ip,
      title,
      lastActiveDate: iat,
    };
    await tokenRepositories.create(tokenData);

    return new ResultObject(
      HTTP_STATUS.OK,
      {
        token,
      },
      [],
    );
  },

  async checkRefreshToken(deviceId: string, iat: Date) {
    const failResult = new ResultObject(HTTP_STATUS.UNAUTHORIZED, null, []);

    const tokenDB = await tokenRepositories.get({
      deviceId,
      iat: new Date(iat),
    });
    if (!tokenDB) {
      return failResult;
    }

    return new ResultObject(
      HTTP_STATUS.OK,
      {
        tokenDB,
      },
      [],
    );
  },

  async updateRefreshToken(
    deviceId: string,
    iat: Date,
    userId: string,
    res: Response,
  ) {
    const accessToken = await jwtService.createToken(userId);
    const newIat = new Date();

    await tokenRepositories.updateIat(deviceId, iat, newIat);

    const token = await jwtService.createRefreshToken({
      userId,
      deviceId,
      iat: newIat,
    });

    this.setCookieToken(res, token);

    return new ResultObject(
      HTTP_STATUS.OK,
      {
        accessToken,
      },
      [],
    );
  },

  async createTokens(
    userId: string,
    ip: string,
    title: string,
    res: Response,
  ) {
    const accessToken = await jwtService.createToken(userId);
    const refreshTokenResult = await this.setRefreshToken(userId, ip, title);

    this.setCookieToken(res, refreshTokenResult.data.token);

    return new ResultObject(
      HTTP_STATUS.OK,
      {
        accessToken,
      },
      [],
    );
  },

  setCookieToken(res: Response, token: string) {
    res.cookie('refreshToken', token, {
      httpOnly: true,
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000, //7 дней
      secure: true,
    });
  },

  async deleteToken(deviceId: string, res: Response) {
    await tokenRepositories.deleteByDeviceId(deviceId);
    res.clearCookie('refreshToken');

    return new ResultObject(HTTP_STATUS.NO_CONTENT, true, []);
  },
};
