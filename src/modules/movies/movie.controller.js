import * as movieService from "./movie.service.js";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

export const createMovie = asyncHandler(async (req, res) => {
  const movie = await movieService.createMovie(req.validatedData.body);

  res.status(201).json(new ApiResponse(201, { movie }, "Movie created"));
});

export const listMovies = asyncHandler(async (req, res) => {
  const data = await movieService.listMovies(req.validatedData.query);

  res.status(200).json(new ApiResponse(200, data));
});

export const getMovie = asyncHandler(async (req, res) => {
  const movie = await movieService.getMovie(req.validatedData.params.id);

  res.status(200).json(new ApiResponse(200, { movie }));
});

export const updateMovie = asyncHandler(async (req, res) => {
  const { params, body } = req.validatedData;
  const movie = await movieService.updateMovie(params.id, body);

  res.status(200).json(new ApiResponse(200, { movie }, "Movie updated"));
});

export const archiveMovie = asyncHandler(async (req, res) => {
  const movie = await movieService.archiveMovie(req.validatedData.params.id);

  res.status(200).json(new ApiResponse(200, { movie }, "Movie archived"));
});

// Public (no login): active movies only
export const publicListMovies = asyncHandler(async (req, res) => {
  const data = await movieService.listMovies({
    ...req.validatedData.query,
    isActive: "true",
  });

  res.status(200).json(new ApiResponse(200, data));
});

export const publicGetMovie = asyncHandler(async (req, res) => {
  const movie = await movieService.getMovie(req.validatedData.params.id, {
    onlyActive: true,
  });

  res.status(200).json(new ApiResponse(200, { movie }));
});

export const movieFilters = asyncHandler(async (req, res) => {
  const data = await movieService.getFilterOptions();

  res.status(200).json(new ApiResponse(200, data));
});
