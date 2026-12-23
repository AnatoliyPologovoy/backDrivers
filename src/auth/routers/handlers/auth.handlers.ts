import { Request, Response } from 'express';
import { Login } from '../../types/types';
import { authService } from '../../application/auth.service';
import { HTTP_STATUS } from '../../../core/constants';
import { getErrorResponse } from '../../../core/utils';
import { usersQueryRepositories } from '../../../users/repositories/users.query.repositories';
import { User } from '../../../users/types/user.type';
import { tokenService } from '../../application/token.service';

export async function login(
  req: Request<{}, void, Login, Record<string, any>>,
  res: Response,
) {
  try {
    const ip = req.clientIp ?? '';
    const title = (req.headers['user-agent'] as string) ?? '';

    const result = await authService.login(req.body, ip, title, res);
    if (result.data) {
      return res.status(result.status).send(result.data);
    }

    return res.status(result.status).json(getErrorResponse(result.extensions));
  } catch (e) {
    console.log('Error login ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

export async function refreshToken(
  req: Request<{}, void, void, Record<string, any>>,
  res: Response,
) {
  try {
    const deviceId = req.token?.deviceId ?? '';
    const iat = req.token?.iat ?? new Date();
    const userId = req.user?.id ?? '';
    const ip = req.clientIp ?? '';

    const result = await authService.refreshToken({
      deviceId,
      iat,
      userId,
      res,
      ip,
    });
    if (result.data) {
      return res.status(result.status).send(result.data);
    }

    return res.status(result.status).json(getErrorResponse(result.extensions));
  } catch (e) {
    console.log('Error refreshToken ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

export async function logout(
  req: Request<{}, void, void, Record<string, any>>,
  res: Response,
) {
  try {
    const deviceId = req.token?.deviceId ?? '';
    const iat = req.token?.iat ?? new Date();

    const result = await authService.logout(deviceId, iat, res);
    if (result.data) {
      return res.sendStatus(result.status);
    }

    return res.status(result.status).json(getErrorResponse(result.extensions));
  } catch (e) {
    console.log('Error refreshToken ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

export async function registration(
  req: Request<{}, void, User, Record<string, any>>,
  res: Response,
) {
  try {
    const regResult = await authService.registration(req.body);

    if (!regResult.data) {
      return res
        .status(regResult.status)
        .json(getErrorResponse(regResult.extensions));
    }

    return res.sendStatus(HTTP_STATUS.NO_CONTENT);
  } catch (e) {
    console.log('Error registration ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

export async function confirmRegistration(
  req: Request<{}, void, { code: string }, Record<string, any>>,
  res: Response,
) {
  try {
    console.log('confirmRegistration---   ', req.body.code);
    const result = await authService.confirmRegistration(req.body.code);

    if (!result.data) {
      return res
        .status(result.status)
        .json(getErrorResponse(result.extensions));
    }

    return res.sendStatus(result.status);
  } catch (e) {
    console.log('Error confirmRegistration ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

export async function resendingConfirmCode(
  req: Request<{}, void, { email: string }, Record<string, any>>,
  res: Response,
) {
  try {
    const result = await authService.resendingConfirmCode(req.body.email);

    if (!result.data) {
      return res
        .status(result.status)
        .json(getErrorResponse(result.extensions));
    }

    return res.sendStatus(result.status);
  } catch (e) {
    console.log('Error resendingConfirmCode ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

export async function passwordRecovery(
  req: Request<{}, void, { email: string }, Record<string, any>>,
  res: Response,
) {
  try {
    const result = await authService.passwordRecovery(req.body.email);

    if (!result.data) {
      return res
        .status(result.status)
        .json(getErrorResponse(result.extensions));
    }

    return res.sendStatus(result.status);
  } catch (e) {
    console.log('Error passwordRecovery ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

export async function setNewPassword(
  req: Request<
    {},
    void,
    { newPassword: string; recoveryCode: string },
    Record<string, any>
  >,
  res: Response,
) {
  try {
    const { recoveryCode, newPassword } = req.body;
    const result = await authService.setNewPassword(recoveryCode, newPassword);

    if (!result.data) {
      return res
        .status(result.status)
        .json(getErrorResponse(result.extensions));
    }

    return res.sendStatus(result.status);
  } catch (e) {
    console.log('Error passwordRecovery ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

export async function me(
  req: Request<{}, void, Login, Record<string, any>>,
  res: Response,
) {
  try {
    const userId = req?.user?.id;
    if (!userId) {
      return res.sendStatus(HTTP_STATUS.UNAUTHORIZED);
    }
    const user = await usersQueryRepositories.getUserForMe(userId);
    if (!user) {
      return res.sendStatus(HTTP_STATUS.BAD_REQUEST);
    }

    return res.status(HTTP_STATUS.OK).send(user);
  } catch (e) {
    console.log('Error me ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
