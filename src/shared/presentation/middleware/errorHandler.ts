import { Request, Response, NextFunction } from 'express';
import { DomainError } from '@shared/domain/errors/DomainError';
import { QuotaExceededError } from '@shared/domain/errors/QuotaExceededError';
import { NotFoundError } from '@shared/domain/errors/NotFoundError';
import { PaymentFailedError } from '@shared/domain/errors/PaymentFailedError';
import { InvalidSubscriptionError } from '@shared/domain/errors/InvalidSubscriptionError';

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  // Handle domain errors
  if (err instanceof DomainError) {
    const statusCode = getStatusCodeForDomainError(err);
    const response: ErrorResponse = {
      error: {
        code: err.code,
        message: err.message,
      },
    };
    res.status(statusCode).json(response);
    return;
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    const response: ErrorResponse = {
      error: {
        code: 'VALIDATION_ERROR',
        message: err.message,
      },
    };
    res.status(400).json(response);
    return;
  }

  // Handle unexpected errors
  // eslint-disable-next-line no-console
  console.error('Unexpected error:', err);

  const response: ErrorResponse = {
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
    },
  };
  res.status(500).json(response);
};

function getStatusCodeForDomainError(error: DomainError): number {
  if (error instanceof QuotaExceededError) {
    return 429; // Too Many Requests
  }
  if (error instanceof NotFoundError) {
    return 404; // Not Found
  }
  if (error instanceof PaymentFailedError) {
    return 402; // Payment Required
  }
  if (error instanceof InvalidSubscriptionError) {
    return 400; // Bad Request
  }
  return 500; // Internal Server Error
}
