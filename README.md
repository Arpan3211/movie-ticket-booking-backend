# Movie Ticket Booking – Backend (`server`)

REST API for the Movie Ticket Booking (MTB) project. It is built with **Node.js**, **Express 5** and **MongoDB (Mongoose)**, and uses ES modules.

## Table of contents

- [Tech stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Available scripts](#available-scripts)
- [API reference](#api-reference)
- [Project structure](#project-structure)
- [Architecture notes](#architecture-notes)
- [Code quality and Git hooks](#code-quality-and-git-hooks)
- [Adding a new module](#adding-a-new-module)
- [Troubleshooting](#troubleshooting)

---

## Tech stack

| Concern       | Tool                                      |
| ------------- | ----------------------------------------- |
| Runtime       | Node.js (ES modules, `"type": "module"`)  |
| Web framework | Express 5                                 |
| Database      | MongoDB via Mongoose 9                    |
| Validation    | Zod 4 (env config and request validation) |
| Logging       | Pino, pino-http, pino-pretty (dev)        |
| Config        | dotenv                                    |
| Linting       | ESLint 10 (flat config)                   |
| Formatting    | Prettier 3                                |
| Git hooks     | Husky + lint-staged                       |
| Dev server    | Nodemon                                   |

## Prerequisites

- **Node.js** 20 or newer (the project was developed on Node 24)
- **npm**
- A running **MongoDB** instance, either local or [MongoDB Atlas](https://www.mongodb.com/atlas)
- **Git** (see the [Troubleshooting](#troubleshooting) note about old Git versions)

## Getting started

```bash
# 1. Go to the server folder
cd server

# 2. Install dependencies (this also installs the Husky git hooks via the `prepare` script)
npm install

# 3. Create your environment file
cp .env.example .env      # or create .env manually, see below

# 4. Start the dev server with auto-reload
npm run dev
```

Once it starts, verify it works:

```bash
curl http://localhost:5000/api/v1/health
```

## Environment variables

Configuration is loaded from `.env` and **validated at startup** with Zod in [`src/config/env.js`](src/config/env.js). If any value is invalid, the app prints the validation errors and exits with code `1`.

| Variable      | Required | Default       | Description                                                         |
| ------------- | -------- | ------------- | ------------------------------------------------------------------- |
| `NODE_ENV`    | No       | `development` | One of `development`, `production`, `testing`                       |
| `PORT`        | No       | `5000`        | Port the HTTP server listens on (1–65535)                           |
| `MONGODB_URI` | **Yes**  | none          | MongoDB connection string                                           |
| `LOG_LEVEL`   | No       | `info`        | One of `fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent` |

Example `.env`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/mtb
LOG_LEVEL=debug
```

> **Notes**
>
> - Write values as plain `KEY=value`. Do **not** add a trailing `;` or quotes around the whole line. `PORT=5000;` is read as the string `"5000;"` and fails validation.
> - `.env` is git-ignored. Never commit real credentials. Commit a `.env.example` with placeholder values instead (it is allowed by `.gitignore`).

## Available scripts

| Script                 | Command                 | Purpose                                                  |
| ---------------------- | ----------------------- | -------------------------------------------------------- |
| `npm run dev`          | `nodemon src/server.js` | Start with auto-restart on file changes                  |
| `npm start`            | `node src/server.js`    | Start in production mode                                 |
| `npm run lint`         | `eslint .`              | Check code for lint errors                               |
| `npm run lint:fix`     | `eslint . --fix`        | Auto-fix lint errors                                     |
| `npm run format`       | `prettier --write .`    | Format all files                                         |
| `npm run format:check` | `prettier --check .`    | Check formatting without writing (useful in CI)          |
| `npm run prepare`      | `husky`                 | Installs git hooks (runs automatically on `npm install`) |

## API reference

Base URL: `http://localhost:<PORT>/api/v1`

### Health check

`GET /api/v1/health`

```json
{
  "success": true,
  "status": "OK",
  "message": "Server is running",
  "timestamp": "2026-01-01T10:00:00.000Z",
  "uptime": 123.45
}
```

### Error format

All errors go through the central error middleware and share one shape:

```json
{
  "success": false,
  "message": "Route not found: GET /api/v1/unknown",
  "errors": []
}
```

- Validation failures return `400` with `errors` as a list of `{ "field": "...", "message": "..." }`.
- Unknown routes return `404`.
- Unexpected errors return `500` with the generic message `Internal Server Error`. The real error is only logged.
- In `development`, a `stack` field is also included in the response.

## Project structure

```text
server/
├── src/
│   ├── config/
│   │   ├── env.js                     # Zod-validated environment config
│   │   ├── database.js                # MongoDB (Mongoose) connection
│   │   └── logger.js                  # Pino logger (pretty output in development)
│   │
│   ├── middleware/
│   │   ├── request-logger.middleware.js  # pino-http request/response logging
│   │   ├── validate.middleware.js        # Zod schema validation for body/query/params
│   │   ├── not-found.middleware.js       # 404 handler
│   │   └── error.middleware.js           # Central error handler
│   │
│   ├── modules/
│   │   └── health/
│   │       └── health.routes.js       # GET /api/v1/health
│   │
│   ├── utils/
│   │   ├── ApiError.js                # Operational error with status code
│   │   ├── ApiResponse.js             # Standard success response wrapper
│   │   └── asyncHandler.js            # Forwards async errors to Express
│   │
│   ├── app.js                         # Express app: middleware and routes
│   └── server.js                      # Entry point: connect DB, then listen
│
├── .husky/                            # Git hooks (pre-commit runs lint-staged)
├── eslint.config.js
├── .prettierrc.json
├── .prettierignore
├── .gitignore
├── package.json
└── README.md
```

### Planned (not yet implemented)

Auth, users, movies, theatres, shows, bookings and payments modules are planned. Each will live in its own folder under `src/modules/`.

## Architecture notes

### Startup flow

1. [`src/server.js`](src/server.js) imports `env.js`, which loads and validates configuration.
2. It connects to MongoDB with `connectDB()`.
3. Only after the connection succeeds does it call `app.listen(PORT)`.
4. If anything fails, it logs a `fatal` error and exits with code `1`.

`app.js` is kept separate from `server.js` so the Express app can be imported in tests without opening a port.

### Middleware order (in `app.js`)

1. `requestLogger` runs first so every request is logged, including failures.
2. `express.json()` parses JSON bodies.
3. Route modules (`/api/v1/...`).
4. `notFoundMiddleware` turns unmatched routes into an `ApiError(404)`.
5. `errorMiddleware` is last and formats every error.

### Error handling

- Throw `new ApiError(statusCode, message, errors?)` for expected failures, such as validation, auth or not found.
- Wrap async route handlers in `asyncHandler(...)` so rejected promises reach the error middleware:

```js
import asyncHandler from "../../utils/asyncHandler.js";
import ApiError from "../../utils/ApiError.js";

export const getMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) throw new ApiError(404, "Movie not found");
  res.status(200).json(new ApiResponse(200, movie));
});
```

### Request validation

Use the `validate` middleware with a Zod schema shaped as `{ body, query, params }`. Parsed data is available on `req.validatedData`:

```js
import { z } from "zod";
import validate from "../../middleware/validate.middleware.js";

const createMovieSchema = z.object({
  body: z.object({
    title: z.string().min(1),
    durationMins: z.number().int().positive(),
  }),
  query: z.object({}),
  params: z.object({}),
});

router.post("/", validate(createMovieSchema), createMovie);
```

### Logging

- Pino logs structured JSON in production and pretty-printed output in `development`.
- `Authorization` and `Cookie` headers are redacted from logs.
- Log verbosity is controlled by `LOG_LEVEL`.

## Code quality and Git hooks

- **Husky** installs a `pre-commit` hook (`.husky/pre-commit`) that runs `npx lint-staged`.
- **lint-staged** runs only on staged files:
  - `*.js, *.mjs, *.cjs` → `eslint --fix` then `prettier --write`
  - `*.json, *.md, *.yml, *.yaml` → `prettier --write`
- Prettier rules: semicolons, double quotes, 2-space indent, 80-column width, ES5 trailing commas, LF line endings.

If a commit is rejected, fix the reported lint errors and commit again. Avoid bypassing hooks with `--no-verify`.

## Adding a new module

Follow the layered pattern under `src/modules/<name>/`:

```text
src/modules/movies/
├── movie.routes.js        # Express router, wires validation and controller
├── movie.controller.js    # HTTP layer: reads the request, sends the response
├── movie.service.js       # Business logic
├── movie.model.js         # Mongoose schema and model
└── movie.validation.js    # Zod schemas
```

Then mount it in [`src/app.js`](src/app.js), before the 404 handler:

```js
import movieRoutes from "./modules/movies/movie.routes.js";
app.use("/api/v1/movies", movieRoutes);
```

## Troubleshooting

| Problem                                            | Cause and fix                                                                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `curl: (7) Connection refused` on the port         | The server isn't running, or `PORT` in `.env` is invalid (for example `5000;`). Remove the stray characters and restart. |
| `Invalid environment configuration` on startup     | A required variable is missing or invalid. Read the printed Zod errors. `MONGODB_URI` is required.                       |
| `MongoDB connection failed`                        | MongoDB isn't running or the URI is wrong. Check `MONGODB_URI` and network access, for example the Atlas IP allow-list.  |
| `lint-staged requires at least Git version 2.32.0` | Your Git is too old for lint-staged 16 or newer. This project pins `lint-staged@^15`, or you can upgrade Git.            |
| Pre-commit hook doesn't run                        | Run `npm install` in `server/` so Husky installs the hooks, and check `git config core.hooksPath`.                       |

## License

ISC
