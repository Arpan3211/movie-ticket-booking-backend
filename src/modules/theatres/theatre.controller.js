import * as theatreService from "./theatre.service.js";
import * as screenService from "./screen.service.js";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

const send = (res, status, data, message) =>
  res.status(status).json(new ApiResponse(status, data, message));

// ---- Theatres
export const createTheatre = asyncHandler(async (req, res) => {
  const theatre = await theatreService.createTheatre(
    req.user.id,
    req.validatedData.body
  );

  send(res, 201, { theatre }, "Theatre created and sent for admin approval");
});

export const listTheatres = asyncHandler(async (req, res) => {
  send(res, 200, { theatres: await theatreService.listTheatres(req.user.id) });
});

export const getTheatre = asyncHandler(async (req, res) => {
  const theatre = await theatreService.getTheatre(
    req.user.id,
    req.validatedData.params.id
  );

  send(res, 200, { theatre });
});

export const updateTheatre = asyncHandler(async (req, res) => {
  const { params, body } = req.validatedData;
  const theatre = await theatreService.updateTheatre(
    req.user.id,
    params.id,
    body
  );

  send(res, 200, { theatre }, "Theatre updated");
});

export const archiveTheatre = asyncHandler(async (req, res) => {
  const theatre = await theatreService.archiveTheatre(
    req.user.id,
    req.validatedData.params.id
  );

  send(res, 200, { theatre }, "Theatre archived");
});

// ---- Screens
export const createScreen = asyncHandler(async (req, res) => {
  const { params, body } = req.validatedData;
  const screen = await screenService.createScreen(
    req.user.id,
    params.theatreId,
    body
  );

  send(res, 201, { screen }, "Screen created");
});

export const listScreens = asyncHandler(async (req, res) => {
  const screens = await screenService.listScreens(
    req.user.id,
    req.validatedData.params.theatreId
  );

  send(res, 200, { screens });
});

export const getScreen = asyncHandler(async (req, res) => {
  const { theatreId, id } = req.validatedData.params;
  const screen = await screenService.getScreen(req.user.id, theatreId, id);

  send(res, 200, { screen });
});

export const updateScreen = asyncHandler(async (req, res) => {
  const { params, body } = req.validatedData;
  const screen = await screenService.updateScreen(
    req.user.id,
    params.theatreId,
    params.id,
    body
  );

  send(res, 200, { screen }, "Screen updated");
});

export const archiveScreen = asyncHandler(async (req, res) => {
  const { theatreId, id } = req.validatedData.params;
  const screen = await screenService.archiveScreen(req.user.id, theatreId, id);

  send(res, 200, { screen }, "Screen archived");
});
