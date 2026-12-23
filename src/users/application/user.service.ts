import { usersRepositories } from '../../users/repositories/users.repositories';
import { hashing } from '../../auth/utils/hashing.utils';
import { User, UserRepo, UsersQuery } from '../types/user.type';
import { ResultObject } from '../../core/ResultObject/ResultObject';
import { HTTP_STATUS } from '../../core/constants';
import { randomUUID } from 'node:crypto';
import { add } from 'date-fns';

export const userService = {
  async prepareCreateUser(userInput: User, isNeedConfirmed: boolean = true) {
    const { login, email, password } = userInput;

    const user = await usersRepositories.getUserByLoginOrByEmail(login, email);
    if (user) {
      const field = user.login === login ? 'login' : 'email';
      return new ResultObject(HTTP_STATUS.BAD_REQUEST, null, [
        {
          message: 'User with this email or login is exist',
          field,
        },
      ]);
    }

    const hashedPass = await hashing.getHash(password);
    const newUser: UserRepo = {
      login,
      email,
      password: hashedPass,
      createdAt: new Date(),
      emailConfirmation: {
        confirmationCode: randomUUID(),
        expirationDate: add(new Date(), {
          hours: 1,
          minutes: 30,
        }),
        isConfirmed: !isNeedConfirmed,
      },
      recoveryData: {
        recoveryCode: '',
        isActiveMode: false,
      },
    };
    return new ResultObject(HTTP_STATUS.CREATED, newUser, []);
  },

  async create(userInput: User, isNeedConfirmed: boolean = true) {
    const newUserResult = await this.prepareCreateUser(
      userInput,
      isNeedConfirmed,
    );
    if (newUserResult.data) {
      const createdId = await usersRepositories.createUser(newUserResult.data);
      return new ResultObject(
        HTTP_STATUS.CREATED,
        { createdId: createdId.toString(), ...newUserResult.data },
        [],
      );
    }
    return newUserResult;
  },

  async deleteUser(id: string) {
    const result = await usersRepositories.deleteUser(id);
    return result > 0;
  },
};
