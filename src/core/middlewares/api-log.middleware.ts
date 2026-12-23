import { NextFunction, Request, Response } from 'express';
import { apiLogsRepositories } from '../repositories/apiLogs.repositories';

// Сохраняет данные о запросе в отдельную коллекцию (для rate limiting / аудита).
export const apiLogMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // await обязателен: rate limiting должен видеть запись до обработки следующего запроса.
    console.log(`${req.method} ${req.originalUrl}`);
    await apiLogsRepositories.add({
      ip: req.clientIp ?? req.ip ?? '',
      url: req.originalUrl,
      date: new Date(),
    });
  } catch (e) {
    console.log('apiLogMiddleware error ' + e);
  }

  next();
};
