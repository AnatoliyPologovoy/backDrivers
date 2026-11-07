import { ResultStatus, ValidationError } from '../types';

export class ResultObject<T> {
  status: ResultStatus;
  errorMessage?: string;
  extensions: ValidationError[];
  data: T;

  constructor(
    status: ResultStatus,
    data: T,
    extensions: ValidationError[],
    errorMessage?: string,
  ) {
    this.status = status;
    this.errorMessage = errorMessage;
    this.extensions = extensions;
    this.data = data;
  }
}
