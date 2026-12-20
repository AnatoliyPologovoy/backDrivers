import { usersRepositories } from '../../users/repositories/users.repositories';
import { Login } from '../types/types';
import { hashing } from '../utils/hashing.utils';
import { ResultObject } from '../../core/ResultObject/ResultObject';
import { HTTP_STATUS } from '../../core/constants';
import { jwtService } from '../utils/jwt.utils';
import { User, UserRepo } from '../../users/types/user.type';
import { userService } from '../../users/application/user.service';
import { sendConfirmationCodeToEmail } from '../utils/sendConfirmationCodeToEmail';
import { isBefore } from 'date-fns';
import { WithId } from 'mongodb';
import { randomUUID } from 'node:crypto';
import { Response, Request } from 'express';
import { tokenService } from './token.service';
import { logout } from '../routers/handlers/auth.handlers';
import { tokenRepositories } from '../repositories/token.repositories';

export const authService = {
  async login(reqBody: Login, ip: string, title: string, res: Response) {
    const { loginOrEmail, password } = reqBody;

    const failResult = new ResultObject(HTTP_STATUS.UNAUTHORIZED, null, [
      {
        message: 'Password or login is wrong',
        field: 'loginOrEmail',
      },
      {
        message: 'Password or login is wrong',
        field: 'password',
      },
    ]);

    const user = await usersRepositories.getUserByLoginOrEmail(loginOrEmail);
    if (!user) {
      console.log('[login] 401: user not found', loginOrEmail);
      return failResult;
    }

    const isValidPass = await hashing.check(password, user.password);
    if (!isValidPass) {
      console.log('[login] 401: wrong password', loginOrEmail);
      return failResult;
    }

    const newTokens = await tokenService.createTokens(
      user._id.toString(),
      ip,
      title,
      res,
    );
    return newTokens;
  },

  async refreshToken({
    deviceId,
    iat,
    userId,
    res,
    ip,
  }: {
    deviceId: string;
    iat: Date;
    userId: string;
    res: Response;
    ip: string;
  }) {
    const checkingTokenResult = await tokenService.checkRefreshToken(
      deviceId,
      iat,
    );
    if (!checkingTokenResult.data) {
      return checkingTokenResult;
    }

    const updateTokensResult = await tokenService.updateRefreshToken(
      deviceId,
      iat,
      userId,
      res,
    );
    return updateTokensResult;
  },

  async logout(deviceId: string, iat: Date, res: Response) {
    const checkingTokenResult = await tokenService.checkRefreshToken(
      deviceId,
      iat,
    );
    if (!checkingTokenResult.data) {
      return checkingTokenResult;
    }
    const deleteTokenResult = await tokenService.deleteToken(deviceId, res);
    return deleteTokenResult;
  },

  async registration(reqBody: User) {
    const createdResult = await userService.create(reqBody, true);
    if (!createdResult.data) {
      return createdResult;
    }
    const {
      email,
      emailConfirmation: { confirmationCode },
    } = createdResult.data;

    await sendConfirmationCodeToEmail(email, confirmationCode);

    return new ResultObject(HTTP_STATUS.NO_CONTENT, createdResult.data, []);
  },

  async verifyConfirmationCodeByUser(user: WithId<UserRepo> | null) {
    const nowTime = new Date();
    const isValidTime = user
      ? isBefore(nowTime, user.emailConfirmation.expirationDate)
      : false;

    if (!user || user?.emailConfirmation.isConfirmed || !isValidTime) {
      return new ResultObject(HTTP_STATUS.BAD_REQUEST, null, [
        {
          message: 'Code is invalid',
          field: 'code',
        },
      ]);
    }
    return new ResultObject(HTTP_STATUS.NO_CONTENT, user, []);
  },

  async confirmRegistration(code: string) {
    const user = await usersRepositories.getUserByConfirmationCode(code);
    const verifyResult = await this.verifyConfirmationCodeByUser(user);
    if (!verifyResult.data) {
      return verifyResult;
    }
    const userId = verifyResult.data._id.toString();
    const isOk = await usersRepositories.confirmUser(userId);
    if (!isOk) {
      throw new Error('confirmUser something wrong');
    }

    return verifyResult;
  },

  async resendingConfirmCode(email: string) {
    // POST -> "auth/registration-email-resending": should send email with new code if user exists but not confirmed yet; status 204;
    const user = await usersRepositories.getUserByLoginOrEmail(email);
    const isConfirmed = user && user.emailConfirmation.isConfirmed;
    if (!user || isConfirmed) {
      return new ResultObject(HTTP_STATUS.BAD_REQUEST, null, [
        {
          message: 'User not found or user will be confirmed',
          field: 'email',
        },
      ]);
    }

    const newConfirmCode = randomUUID();
    await usersRepositories.setNewConfirmCode(
      user._id.toString(),
      newConfirmCode,
    );
    console.log('setNewConfirmCode---   ', newConfirmCode);
    await sendConfirmationCodeToEmail(email, newConfirmCode);

    return new ResultObject(HTTP_STATUS.NO_CONTENT, user, []);
  },
};
