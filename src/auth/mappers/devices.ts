import { DeviceOutput, TokenDB } from '../types/types';
import { WithId } from 'mongodb';

export const mapToDevices = (devicesDB: WithId<TokenDB>[]): DeviceOutput[] => {
  return devicesDB.map((item) => ({
    ip: item.ip,
    title: 'not title ' + item.deviceId,
    deviceId: item.deviceId,
    lastActiveDate: item.expirationDate.toISOString(),
  }));
};
