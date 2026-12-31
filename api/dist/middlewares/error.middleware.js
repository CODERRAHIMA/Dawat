import AppError from '../utils/AppError.js';
const globalErrorHandler = (error, req, res, next) => {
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
