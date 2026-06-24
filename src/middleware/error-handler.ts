import type { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/http-error';

// Єдиний формат тіла помилки на весь API.
interface ErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown[];
  };
}

// 404 для невідомих маршрутів.
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new HttpError(404, 'NOT_FOUND', `Route ${req.method} ${req.path} not found`));
}

// Централізований обробник: ловить як HttpError, так і неочікувані помилки.
// 4 аргументи — обовʼязкова сигнатура error-handler у Express.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof HttpError) {
    const body: ErrorBody = {
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    };
    res.status(err.status).json(body);
    return;
  }

  // Некоректний JSON у тілі запиту (express.json() кидає SyntaxError зі status 400).
  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as SyntaxError & { status?: number }).status === 400
  ) {
    res.status(400).json({
      error: { code: 'BAD_REQUEST', message: 'Malformed JSON in request body' },
    });
    return;
  }

  // Невідома (неочікувана) помилка — не світимо деталі назовні.
  console.error('[UNHANDLED ERROR]', err);
  const body: ErrorBody = {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
    },
  };
  res.status(500).json(body);
}
