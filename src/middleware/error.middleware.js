import ApiError from "../utils/ApiError.js";
import logger from "../config/logger.js";
import { env } from "../config/env.js";

const errorMiddleware = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const isOperational = err instanceof ApiError;

  const statusCode = isOperational ? err.statusCode : 500;

  const message = isOperational ? err.message : "Internal Server Error";

  const errors = isOperational ? err.errors : [];

  const logData = {
    err,
    requestId: req.id,
    method: req.method,
    url: req.originalUrl,
  };

  if (statusCode >= 500) {
    logger.error(logData, "Internal server error");
  } else {
    logger.warn(logData, "Request failed");
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
    ...(env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};

export default errorMiddleware;
