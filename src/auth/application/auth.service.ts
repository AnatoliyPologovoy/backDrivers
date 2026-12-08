import { usersRepositories } from '../../users/repositories/users.repositories';
import { Login } from '../types/types';
import { hashing } from '../utils/hashing.utils';
import { ResultObject } from '../../core/ResultObject/ResultObject';
import { HTTP_STATUS } from '../../core/constants';
import { jwtService } from '../utils/jwt.utils';
import { User, UserRepo } from '../../users/types/user.type';
import { userService } from '../../users/application/user.service';
import { getErrorResponse } from '../../core/utils';
import { sendConfirmationCodeToEmail } from '../utils/sendConfirmationCodeToEmail';
import { add, isBefore } from 'date-fns';
import { WithId } from 'mongodb';
import { resendingConfirmCode } from '../routers/handlers/auth.handlers';
import { randomUUID } from 'node:crypto';
import { tokenRepositories } from '../repositories/token.repositories';
import { Response } from 'express';

export const authService = {
  async login(reqBody: Login, res: Response) {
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
      return failResult;
    }

    const isValidPass = await hashing.check(password, user.password);
    if (!isValidPass) {
      return failResult;
    }

    const accessToken = await jwtService.createToken(user._id.toString());
    const refreshTokenResult = await this.setRefreshToken();

    res.cookie('refreshToken', refreshTokenResult.data.token, {
      httpOnly: true,
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000, //7 дней
    });

    return new ResultObject(
      HTTP_STATUS.OK,
      {
        accessToken,
      },
      [],
    );
  },

  async setRefreshToken() {
    const token = randomUUID();
    const tokenHash = await hashing.getHash(token);

    const tokenData = {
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

    await sendConfirmationCodeToEmail(email, newConfirmCode);

    return new ResultObject(HTTP_STATUS.NO_CONTENT, user, []);
  },
};
