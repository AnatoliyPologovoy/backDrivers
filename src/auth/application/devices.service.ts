import { ResultObject } from '../../core/ResultObject/ResultObject';
import { HTTP_STATUS } from '../../core/constants';
import { tokenRepositories } from '../repositories/token.repositories';
import { tokenService } from './token.service';
import { Response } from 'express';

export const devicesService = {
  async deleteAll(userId: string, currentDeviceId: string) {
    await tokenRepositories.deleteAllByUserExceptDevice(
      userId,
      currentDeviceId,
    );

    return new ResultObject(HTTP_STATUS.NO_CONTENT, true, []);
  },

  async deleteDevice(
    userId: string,
    deviceId: string,
    currentDeviceId: string,
    res: Response,
  ) {
    const device = await tokenRepositories.getById(deviceId);
    if (!device) {
      return new ResultObject(HTTP_STATUS.NOT_FOUND, false, []);
    }
    if (device.userId !== userId) {
      return new ResultObject(HTTP_STATUS.FORBIDDEN, false, []);
    }

    await tokenRepositories.deleteByDeviceId(deviceId);

    if (deviceId === currentDeviceId) {
      await tokenService.deleteToken(deviceId, res);
    }
    return new ResultObject(HTTP_STATUS.NO_CONTENT, true, []);
  },
};
