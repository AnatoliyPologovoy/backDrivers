import { NextFunction, Request, Response } from 'express';
import { HTTP_STATUS } from '../../constants';
import { apiLogsRepositories } from '../../repositories/apiLogs.repositories';
import { subSeconds } from 'date-fns';

export const rateLimitMiddleware =
  (timeSec: number, maxCount: number) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const requestCount = await apiLogsRepositories.getByTime({
      ip: req.clientIp ?? req.ip ?? '',
      url: req.originalUrl,
      date: subSeconds(new Date(), timeSec),
    });

    // apiLogMiddleware уже записал текущий запрос, поэтому лимит превышен,
    // когда записей в окне стало больше, чем maxCount.
    if (requestCount.length > maxCount) {
      res.sendStatus(HTTP_STATUS.OVER_LIMIT);
      return;
    }
    next(); // Если ошибок нет, передаём управление дальше
  };
