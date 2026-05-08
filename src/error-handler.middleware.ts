import { ErrorRequestHandler } from 'express';
import { ValidationException } from './modern/exceptions/validation.exception';

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err instanceof ValidationException) {
    return res.status(400).json({
      error: 'Bad Request',
      message: err.message,
    });
  }

  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
  });
};
