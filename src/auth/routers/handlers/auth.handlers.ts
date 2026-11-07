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
    const result = await authService.login(req.body);
    if (result.data) {
      return res.status(result.status).send(result.data);
    }

    return res.status(result.status).json(getErrorResponse(result.extensions));
  } catch (e) {
    console.log('Error login ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
