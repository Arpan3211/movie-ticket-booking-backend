import Movie from "./movie.model.js";
import ApiError from "../../utils/ApiError.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toPublicMovie = (movie) => movie.toJSON();

const rethrowDuplicate = (error) => {
  if (error.code === 11000) {
    throw new ApiError(
      409,
      "A movie with this title and release date already exists"
    );
  }

  throw error;
};

export const createMovie = async (data) => {
  try {
    return toPublicMovie(await Movie.create(data));
  } catch (error) {
    return rethrowDuplicate(error);
  }
};

export const listMovies = async ({
  page,
  limit,
  q,
  language,
  genre,
  status,
  isActive,
}) => {
  const filter = {};

  if (q) filter.title = { $regex: escapeRegex(q), $options: "i" };
  if (language) filter.languages = language;
  if (genre) filter.genres = genre;
  if (isActive) filter.isActive = isActive === "true";
  if (status) {
    filter.releaseDate =
      status === "now_showing" ? { $lte: new Date() } : { $gt: new Date() };
  }

  const [movies, total] = await Promise.all([
    Movie.find(filter)
      .sort({ releaseDate: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Movie.countDocuments(filter),
  ]);

  return {
    movies: movies.map(toPublicMovie),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

export const getMovie = async (id, { onlyActive = false } = {}) => {
  const movie = await Movie.findOne({
    _id: id,
    ...(onlyActive && { isActive: true }),
  });

  if (!movie) throw new ApiError(404, "Movie not found");

  return toPublicMovie(movie);
};

export const updateMovie = async (id, data) => {
  try {
    const movie = await Movie.findByIdAndUpdate(id, data, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!movie) throw new ApiError(404, "Movie not found");

    return toPublicMovie(movie);
  } catch (error) {
    return rethrowDuplicate(error);
  }
};

// Archive rather than remove; PATCH { isActive: true } restores it
export const archiveMovie = async (id) => {
  const movie = await Movie.findByIdAndUpdate(
    id,
    { isActive: false },
    { returnDocument: "after" }
  );

  if (!movie) throw new ApiError(404, "Movie not found");

  return toPublicMovie(movie);
};

// Values for the browse-page filter chips
export const getFilterOptions = async () => {
  const [languages, genres] = await Promise.all([
    Movie.distinct("languages", { isActive: true }),
    Movie.distinct("genres", { isActive: true }),
  ]);

  return { languages: languages.sort(), genres: genres.sort() };
};
