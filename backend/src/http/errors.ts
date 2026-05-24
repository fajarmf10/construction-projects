import { Response } from 'express';

export type ApiErrorCode =
  | 'INVALID_QUERY'
  | 'INVALID_PAGINATION'
  | 'DATABASE_ERROR'
  | 'INTERNAL_ERROR'
  | 'NOT_FOUND';

export type ApiError = {
  code: ApiErrorCode;
  message: string;
};

export function sendError(res: Response, status: number, error: ApiError): Response {
  return res.status(status).json({ error });
}
