import type { Request, Response, NextFunction } from 'express';
import { ZodError, type ZodSchema } from 'zod';
import { HttpError, type ErrorDetail } from '../utils/http-error';

function zodToDetails(error: ZodError): ErrorDetail[] {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || undefined,
    message: issue.message,
  }));
}

// Окреме validation middleware: валідує тіло запиту за схемою.
// Розпарсене (типобезпечне) значення кладемо в res.locals.body.
export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      res.locals.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(HttpError.validation(zodToDetails(err)));
        return;
      }
      next(err);
    }
  };
}
