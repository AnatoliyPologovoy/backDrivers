import { HTTP_STATUS } from './constants';

export type ValidationError = {
  message: string;
  field: string;
};

export type ErrorResponse = {
  errorsMessages: ValidationError[];
};

export type ResultStatus = (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS];

export type Result<T = null> = {
  status: ResultStatus;
  errorMessage?: string;
  extensions: ValidationError[];
  data: T;
};
