// Стандартні коди помилок API (стабільний контракт).
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'BAD_REQUEST'
  | 'INTERNAL_ERROR';

export interface ErrorDetail {
  field?: string;
  message: string;
}

// Очікувана помилка застосунку. Error-handler перетворює її на єдиний JSON.
export class HttpError extends Error {
  public readonly status: number;
  public readonly code: ErrorCode;
  public readonly details?: ErrorDetail[];

  constructor(status: number, code: ErrorCode, message: string, details?: ErrorDetail[]) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, HttpError.prototype);
  }

  static notFound(resource: string, id: string): HttpError {
    return new HttpError(404, 'NOT_FOUND', `${resource} with id "${id}" not found`);
  }

  static conflict(message: string): HttpError {
    return new HttpError(409, 'CONFLICT', message);
  }

  static badRequest(message: string, details?: ErrorDetail[]): HttpError {
    return new HttpError(400, 'BAD_REQUEST', message, details);
  }

  static validation(details: ErrorDetail[]): HttpError {
    return new HttpError(400, 'VALIDATION_ERROR', 'Invalid request body', details);
  }
}
