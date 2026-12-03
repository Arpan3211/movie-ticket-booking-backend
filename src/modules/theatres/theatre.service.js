import Theatre from "./theatre.model.js";
import Screen from "./screen.model.js";
import ApiError from "../../utils/ApiError.js";

const duplicate = (error) => {
  if (error.code === 11000) {
    throw new ApiError(
      409,
      "You already have a theatre with this name in this city"
    );
  }

  throw error;
};

// Owners only ever see their own theatres; someone else's id is simply "not found"
export const findOwnedTheatre = async (ownerId, id) => {
  const theatre = await Theatre.findOne({ _id: id, owner: ownerId });

  if (!theatre) throw new ApiError(404, "Theatre not found");

  return theatre;
};

export const createTheatre = async (ownerId, data) => {
  try {
    return (await Theatre.create({ ...data, owner: ownerId })).toJSON();
  } catch (error) {
    return duplicate(error);
  }
};

export const listTheatres = async (ownerId) => {
  const theatres = await Theatre.find({ owner: ownerId }).sort({
    createdAt: -1,
  });

  const counts = await Screen.aggregate([
    {
      $match: {
        theatre: { $in: theatres.map((t) => t._id) },
        isActive: true,
      },
    },
    { $group: { _id: "$theatre", count: { $sum: 1 } } },
  ]);
  const byTheatre = new Map(counts.map((c) => [String(c._id), c.count]));

  return theatres.map((t) => ({
    ...t.toJSON(),
    screenCount: byTheatre.get(String(t._id)) ?? 0,
  }));
};

export const getTheatre = async (ownerId, id) =>
  (await findOwnedTheatre(ownerId, id)).toJSON();

// Status is deliberately not editable here: only an admin can approve/suspend
export const updateTheatre = async (ownerId, id, data) => {
  const theatre = await findOwnedTheatre(ownerId, id);

  theatre.set(data);

  try {
    return (await theatre.save()).toJSON();
  } catch (error) {
    return duplicate(error);
  }
};

// Archive instead of delete; its screens are archived with it
export const archiveTheatre = async (ownerId, id) => {
  const theatre = await findOwnedTheatre(ownerId, id);

  theatre.isActive = false;
  await theatre.save();
  await Screen.updateMany({ theatre: theatre._id }, { isActive: false });

  return theatre.toJSON();
};
