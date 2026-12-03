import mongoose from "mongoose";

import { MOVIE_FORMATS, MOVIE_CERTIFICATES } from "../../constants/movie.js";

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 150,
    },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    durationMinutes: {
      type: Number,
      required: [true, "Duration is required"],
      min: 1,
      max: 600,
    },
    releaseDate: { type: Date, required: [true, "Release date is required"] },
    languages: {
      type: [{ type: String, trim: true }],
      validate: [(v) => v.length > 0, "At least one language is required"],
    },
    genres: {
      type: [{ type: String, trim: true }],
      validate: [(v) => v.length > 0, "At least one genre is required"],
    },
    formats: {
      type: [{ type: String, enum: MOVIE_FORMATS }],
      default: ["2D"],
    },
    certificate: { type: String, enum: MOVIE_CERTIFICATES, required: true },
    director: { type: String, trim: true, maxlength: 100 },
    cast: [{ type: String, trim: true }],
    posterUrl: { type: String, trim: true },
    trailerUrl: { type: String, trim: true },

    // Soft delete: shows and bookings will reference movies, so we archive
    // instead of removing documents.
    isActive: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// The same title may be re-released, but not twice on the same date
movieSchema.index({ title: 1, releaseDate: 1 }, { unique: true });
movieSchema.index({ releaseDate: -1 });

const Movie = mongoose.model("Movie", movieSchema);

export default Movie;
