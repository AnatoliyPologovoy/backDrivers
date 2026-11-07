import { usersRepositories } from '../../users/repositories/users.repositories';
import { Login } from '../types/types';
import { hashing } from '../utils/hashing.utils';
import { ResultObject } from '../../core/ResultObject/ResultObject';
import { HTTP_STATUS } from '../../core/constants';
import { jwtService } from '../utils/jwt.utils';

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
};
