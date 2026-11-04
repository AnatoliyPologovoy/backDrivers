import { Request, Response } from 'express';
import { Login } from '../../types/types';
import { authService } from '../../application/auth.service';
import { HTTP_STATUS } from '../../../core/constants';
import { getErrorResponse } from '../../../core/utils';

export async function login(
  req: Request<{}, void, Login, Record<string, any>>,
  res: Response,
) {
  try {
    const isOk = await authService.login(req.body);
    if (isOk) {
      return res.sendStatus(HTTP_STATUS.NO_CONTENT);
    }

    return res.status(HTTP_STATUS.UNAUTHORIZED).json(
      getErrorResponse([
        {
          message: 'If the password or login is wrong',
          field: 'loginOrEmail',
        },
        {
          message: 'If the password or login is wrong',
          field: 'password',
        },
      ]),
    );
  } catch (e) {
    console.log('Error login ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
