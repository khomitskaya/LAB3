import express, { type Application, type Request, type Response } from 'express';
import apiRoutes from './routes';
import { requestLogger } from './middleware/logger';
import { notFoundHandler, errorHandler } from './middleware/error-handler';

export function createApp(): Application {
  const app = express();

  app.use(express.json());
  app.use(requestLogger);

  // Health-check.
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api', apiRoutes);

  // 404 та централізована обробка помилок — завжди в кінці.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
