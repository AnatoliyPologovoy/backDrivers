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
  async setRefreshToken(userId: string) {
    const tokenId = new ObjectId().toString();
    const token = await jwtService.createRefreshToken({ tokenId, userId });
    const tokenHash = await hashing.getHash(token);

    const tokenData = {
      _id: new ObjectId(tokenId),
      token: tokenHash,
      expirationDate: add(new Date(), {
        seconds: 20,
      }),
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

  async checkRefreshToken(tokenId: string, token: string) {
    const failResult = new ResultObject(HTTP_STATUS.UNAUTHORIZED, null, []);
    const tokenDB = await tokenRepositories.get(tokenId);
    if (!tokenDB) {
      return failResult;
    }
    const isValidPass = await hashing.check(token, tokenDB.token);
    const nowTime = new Date();
    const isValidTime = isBefore(nowTime, tokenDB.expirationDate);
    if (!isValidPass || !isValidTime) {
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

  async createTokens(userId: string, res: Response) {
    const accessToken = await jwtService.createToken(userId);
    const refreshTokenResult = await this.setRefreshToken(userId);

    res.cookie('refreshToken', refreshTokenResult.data.token, {
      httpOnly: true,
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000, //7 дней
      secure: true,
    });

    return new ResultObject(
      HTTP_STATUS.OK,
      {
        accessToken,
      },
      [],
    );
  },

  async deleteToken(tokenId: string, res: Response) {
    await tokenRepositories.delete(tokenId);
    res.clearCookie('refreshToken');

    return new ResultObject(HTTP_STATUS.NO_CONTENT, true, []);
  },
};
