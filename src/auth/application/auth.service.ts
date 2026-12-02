import { usersRepositories } from '../../users/repositories/users.repositories';
import { Login } from '../types/types';
import { hashing } from '../utils/hashing.utils';
import { ResultObject } from '../../core/ResultObject/ResultObject';
import { HTTP_STATUS } from '../../core/constants';
import { jwtService } from '../utils/jwt.utils';
import { User } from '../../users/types/user.type';
import { userService } from '../../users/application/user.service';
import { getErrorResponse } from '../../core/utils';
import { sendConfirmationCodeToEmail } from '../utils/sendConfirmationCodeToEmail';
import { isBefore } from 'date-fns';

export const authService = {
  async login(reqBody: Login) {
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

    return new ResultObject(
      HTTP_STATUS.OK,
      {
        accessToken,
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

  async verifyConfirmationCode(code: string) {
    const nowTime = Date.now();
    const user = await usersRepositories.getUserByConfirmationCode(code);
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
    const verifyResult = await this.verifyConfirmationCode(code);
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
};
