import type { Request, Response, NextFunction } from 'express';

// Логування кожного запиту: метод, шлях, код відповіді, час (мс).
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    const ts = new Date().toISOString();
    console.log(
      `[${ts}] ${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(1)}ms`,
    );
  });

  next();
}
