import pino from "pino";
import { env } from "./env.js";

const loggerOptions = {
  level: env.LOG_LEVEL,

  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie"],
    censor: "[REDACTED]",
  },
};

const logger =
  env.NODE_ENV === "development"
    ? pino(
        loggerOptions,
        pino.transport({
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        })
      )
    : pino(loggerOptions);

export default logger;
