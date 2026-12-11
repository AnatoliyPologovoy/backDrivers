import { Request, Response } from 'express';
import { HTTP_STATUS } from '../../../core/constants';
import { getErrorResponse } from '../../../core/utils';
import { tokenQueryRepositories } from '../../repositories/token.query.repositories';
import { devicesService } from '../../application/devices.service';

export async function getAll(
  req: Request<{}, void, void, Record<string, any>>,
  res: Response,
) {
  try {
    const result = await tokenQueryRepositories.getAll(req.user?.id ?? '');

    return res.status(HTTP_STATUS.OK).send(result);
  } catch (e) {
    console.log('Error device getAll ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

export async function deleteAll(
  req: Request<{}, void, void, Record<string, any>>,
  res: Response,
) {
  try {
    const userId = req.user?.id ?? '';

    const result = await devicesService.deleteAll(userId, res);

    if (result.data) {
      return res.status(result.status).send(result.data);
    }

    return res.status(result.status).json(getErrorResponse(result.extensions));
  } catch (e) {
    console.log('Error device deleteAll ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

export async function deleteById(
  req: Request<{}, void, void, Record<string, any>>,
  res: Response,
) {
  try {
    const deviceId = req.token?.deviceId ?? '';
    const userId = req.user?.id ?? '';

    const result = await devicesService.deleteDevice(userId, deviceId, res);
    if (result.data) {
      return res.status(result.status).send(result.data);
    }

    return res.status(result.status).json(getErrorResponse(result.extensions));
  } catch (e) {
    console.log('Error device deleteById ' + e);
    return res.sendStatus(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
