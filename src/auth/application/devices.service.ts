import { ResultObject } from '../../core/ResultObject/ResultObject';
import { HTTP_STATUS } from '../../core/constants';
import { tokenRepositories } from '../repositories/token.repositories';
import { Response } from 'express';

export const devicesService = {
  async deleteAll(userId: string, res: Response) {
    const result = await tokenRepositories.deleteAllByUser(userId);
    res.clearCookie('refreshToken');

    return new ResultObject(HTTP_STATUS.NO_CONTENT, result, []);
  },

  async deleteDevice(userId: string, deviceId: string, res: Response) {
    const devices = await tokenRepositories.getAll({ userId });
    const isExistCurrentDevice =
      devices.findIndex((item) => item.deviceId === deviceId) !== -1;
    if (!isExistCurrentDevice) {
      return new ResultObject(HTTP_STATUS.FORBIDDEN, false, []);
    }

    const result = await tokenRepositories.deleteByDeviceId(deviceId);
    if (result) {
      res.clearCookie('refreshToken');
      return new ResultObject(HTTP_STATUS.NO_CONTENT, result, []);
    }

    return new ResultObject(HTTP_STATUS.NOT_FOUND, result, []);
  },
};
