import ApiError from "../utils/ApiError.js";
import logger from "../config/logger.js";
import { env } from "../config/env.js";

const errorMiddleware = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const isOperational = err instanceof ApiError;
  // express.json() throws this for malformed request bodies
  const isBadJson = err.type === "entity.parse.failed";

  const statusCode = isOperational ? err.statusCode : isBadJson ? 400 : 500;

  const message = isOperational
    ? err.message
    : isBadJson
      ? "Malformed JSON in request body"
      : "Internal Server Error";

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
