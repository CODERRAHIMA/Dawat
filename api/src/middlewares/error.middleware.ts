import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import AppError from '../utils/AppError.js';

const globalErrorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = 500;
  let message = 'Something went wrong!';

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  }

  console.error(error);

  res.status(statusCode).json({
    success: false,
    message,
    path: req.originalUrl,
  });
};

export default globalErrorHandler;