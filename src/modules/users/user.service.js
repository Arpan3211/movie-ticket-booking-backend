import User from "./user.model.js";
import ApiError from "../../utils/ApiError.js";
import { revokeAllUserTokens } from "./token.service.js";
import { toPublicUser } from "./auth.service.js";

export const listUsers = async () => {
  const users = await User.find().sort({ createdAt: -1 });

  return users.map(toPublicUser);
};

export const updateRole = async ({ actorId, userId, role }) => {
  if (actorId === userId) {
    throw new ApiError(400, "You cannot change your own role");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { role },
    { returnDocument: "after", runValidators: true }
  );

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Force re-login so the new role is reflected in fresh sessions
  await revokeAllUserTokens(user._id);

  return toPublicUser(user);
};
