import express from "express";

import requestLogger from "./middleware/request-logger.middleware.js";
import errorMiddleware from "./middleware/error.middleware.js";
import notFoundMiddleware from "./middleware/not-found.middleware.js";

import healthRoutes from "./modules/health/health.routes.js";

const app = express();

// Request logging should run early
app.use(requestLogger);

// Body parsing
app.use(express.json());

// Routes
app.use("/api/v1/health", healthRoutes);

// 404 handling
app.use(notFoundMiddleware);

// Centralized error handling
app.use(errorMiddleware);

export default app;
