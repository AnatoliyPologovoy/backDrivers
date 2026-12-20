import { NextFunction, Request, Response } from 'express';
import { jwtService } from '../utils/jwt.utils';
import { tokenRepositories } from '../repositories/token.repositories';

export const refreshTokenGuard = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const refreshToken: string | null = req?.cookies?.refreshToken ?? null;

  if (!refreshToken) return res.sendStatus(401);
  const payload = await jwtService.verifyRefreshToken(refreshToken);
  if (payload) {
    // const ip = req.clientIp;
    const { userId, iat, deviceId } = payload;

    // JWT остаётся валидным и после удаления устройства,
    // поэтому сверяем его с записью в БД.
    const tokenDB = await tokenRepositories.get({ deviceId, iat });
    if (!tokenDB) return res.sendStatus(401);

    req.token = { iat, deviceId };
    req.user = { id: userId };
    next();

    return;
  }
  res.sendStatus(401);

  return;
};
