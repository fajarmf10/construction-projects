import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import { sendError } from './http/errors';
import projectsRouter from './routes/projects';

const app = express();

app.use(cors({
  origin: '*',
  exposedHeaders: ['X-Total-Count', 'X-Page', 'X-Per-Page'],
}));

app.use('/api', projectsRouter);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[error]', err);

  const isDbErr = err.message.toLowerCase().includes('sqlite');
  sendError(res, 500, {
    code: isDbErr ? 'DATABASE_ERROR' : 'INTERNAL_ERROR',
    message: 'An unexpected error occurred',
  });
});

app.use((_req: Request, res: Response) => {
  sendError(res, 404, {
    code: 'NOT_FOUND',
    message: 'Route not found',
  });
});

export default app;
