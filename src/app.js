import express from "express";
import cookieParser from "cookie-parser";

import requestLogger from "./middleware/request-logger.middleware.js";
import errorMiddleware from "./middleware/error.middleware.js";
import notFoundMiddleware from "./middleware/not-found.middleware.js";

import healthRoutes from "./modules/health/health.routes.js";
import authRoutes from "./modules/users/auth.routes.js";
import userRoutes from "./modules/users/user.routes.js";
import movieRoutes from "./modules/movies/movie.routes.js";
import publicMovieRoutes from "./modules/movies/movie.public.routes.js";
import ownerTheatreRoutes from "./modules/theatres/theatre.routes.js";

const app = express();

// Request logging should run early
app.use(requestLogger);

// Body parsing
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/movies", publicMovieRoutes);
app.use("/api/v1/admin/movies", movieRoutes);
app.use("/api/v1/owner/theatres", ownerTheatreRoutes);

// 404 handling
app.use(notFoundMiddleware);

// Centralized error handling
app.use(errorMiddleware);

export default app;
