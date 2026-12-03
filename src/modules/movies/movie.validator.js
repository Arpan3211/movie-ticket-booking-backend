import { z } from "zod";

import { MOVIE_FORMATS, MOVIE_CERTIFICATES } from "../../constants/movie.js";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid movie id");

const tags = (label) =>
  z
    .array(z.string().trim().min(1).max(40))
    .min(1, `At least one ${label} is required`)
    .max(10)
    .transform((list) => [...new Set(list)]);

// Empty string clears the field
const url = z
  .url({ protocol: /^https?$/, message: "Must be an http(s) URL" })
  .max(500)
  .or(z.literal(""));

// No .default() here on purpose: PATCH reuses this via .partial() and must not
// inject defaults for fields the admin did not send. Mongoose applies defaults.
const movieBody = z.object({
  title: z.string().trim().min(1, "Title is required").max(150),
  description: z.string().trim().max(2000),
  durationMinutes: z.number().int().min(1).max(600),
  releaseDate: z.coerce.date(),
  languages: tags("language"),
  genres: tags("genre"),
  formats: z.array(z.enum(MOVIE_FORMATS)).min(1).max(MOVIE_FORMATS.length),
  certificate: z.enum(MOVIE_CERTIFICATES),
  director: z.string().trim().max(100),
  cast: z.array(z.string().trim().min(1).max(100)).max(30),
  posterUrl: url,
  trailerUrl: url,
  isActive: z.boolean(),
});

const requiredOnCreate = [
  "title",
  "durationMinutes",
  "releaseDate",
  "languages",
  "genres",
  "certificate",
];

export const createMovieSchema = z.object({
  body: movieBody
    .partial()
    .required(Object.fromEntries(requiredOnCreate.map((k) => [k, true]))),
});

export const updateMovieSchema = z.object({
  params: z.object({ id: objectId }),
  body: movieBody
    .partial()
    .refine((b) => Object.keys(b).length > 0, "Provide at least one field"),
});

export const movieIdSchema = z.object({ params: z.object({ id: objectId }) });

export const listMoviesSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    q: z.string().trim().max(100).optional(),
    language: z.string().trim().optional(),
    genre: z.string().trim().optional(),
    // now_showing = released already, upcoming = release date in the future
    status: z.enum(["now_showing", "upcoming"]).optional(),
    // "true" | "false"; omit to list both active and archived
    isActive: z.enum(["true", "false"]).optional(),
  }),
});

// Public browsing: archived movies are never exposed, so no isActive filter
export const publicListMoviesSchema = z.object({
  query: listMoviesSchema.shape.query.omit({ isActive: true }),
});
