import Screen from "./screen.model.js";
import { findOwnedTheatre } from "./theatre.service.js";
import { buildLayout, validateLayout } from "./seat-layout.js";
import ApiError from "../../utils/ApiError.js";

// Accepts { columns, rows } or { columns, sections } and returns a valid
// { columns, rows }, or throws a 400 listing every problem.
const normalizeLayout = ({ columns, rows, sections }) => {
  const toError = (messages) =>
    new ApiError(
      400,
      "Invalid seat layout",
      messages.map((message) => ({ field: "layout", message }))
    );

  if (sections) {
    try {
      return buildLayout({ columns, sections });
    } catch (error) {
      throw toError(error.message.split("; "));
    }
  }

  const layout = {
    columns,
    rows: rows.map((r) => ({
      label: r.label.toUpperCase(),
      category: r.category,
      gaps: r.gaps ?? [],
    })),
  };
  const errors = validateLayout(layout);

  if (errors.length) throw toError(errors);

  return layout;
};

const duplicate = (error) => {
  if (error.code === 11000) {
    throw new ApiError(409, "This theatre already has a screen with that name");
  }

  throw error;
};

const findScreen = async (theatreId, id) => {
  const screen = await Screen.findOne({ _id: id, theatre: theatreId });

  if (!screen) throw new ApiError(404, "Screen not found");

  return screen;
};

export const createScreen = async (ownerId, theatreId, data) => {
  const theatre = await findOwnedTheatre(ownerId, theatreId);

  if (!theatre.isActive) {
    throw new ApiError(400, "Restore the theatre before adding screens");
  }

  try {
    const screen = await Screen.create({
      ...data,
      theatre: theatre._id,
      layout: normalizeLayout(data.layout),
    });

    return screen.toJSON();
  } catch (error) {
    return duplicate(error);
  }
};

export const listScreens = async (ownerId, theatreId) => {
  const theatre = await findOwnedTheatre(ownerId, theatreId);
  const screens = await Screen.find({ theatre: theatre._id }).sort({ name: 1 });

  return screens.map((s) => s.toJSON());
};

export const getScreen = async (ownerId, theatreId, id) => {
  const theatre = await findOwnedTheatre(ownerId, theatreId);

  return (await findScreen(theatre._id, id)).toJSON();
};

export const updateScreen = async (ownerId, theatreId, id, data) => {
  const theatre = await findOwnedTheatre(ownerId, theatreId);
  const screen = await findScreen(theatre._id, id);

  if (data.isActive && !theatre.isActive) {
    throw new ApiError(400, "Restore the theatre before restoring its screens");
  }

  const { layout, ...rest } = data;

  screen.set(rest);
  if (layout) screen.layout = normalizeLayout(layout);

  try {
    return (await screen.save()).toJSON();
  } catch (error) {
    return duplicate(error);
  }
};

export const archiveScreen = async (ownerId, theatreId, id) => {
  const theatre = await findOwnedTheatre(ownerId, theatreId);
  const screen = await findScreen(theatre._id, id);

  screen.isActive = false;

  return (await screen.save()).toJSON();
};
