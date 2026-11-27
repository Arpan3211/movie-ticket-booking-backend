import { env } from "./config/env.js";
import connectDB from "./config/database.js";
import app from "./app.js";
import logger from "./config/logger.js";

const startServer = async () => {
  try {
    await connectDB();

    app.listen(env.PORT, () => {
      logger.info(
        {
          port: env.PORT,
          environment: env.NODE_ENV,
        },
        "Server started successfully"
      );
    });
  } catch (error) {
    logger.fatal({ err: error }, "Server initialization failed");
    process.exit(1);
  }
};

startServer();
