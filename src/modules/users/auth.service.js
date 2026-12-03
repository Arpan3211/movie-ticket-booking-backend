import bcrypt from "bcrypt";
import crypto from "node:crypto";

import User from "./user.model.js";
import ApiError from "../../utils/ApiError.js";
import {
  signAccessToken,
  issueRefreshToken,
  consumeRefreshToken,
  revokeRefreshToken,
  revokeAllUserTokens,
} from "./token.service.js";

const SALT_ROUNDS = 12;

export const toPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

export const signup = async ({ name, email, password }) => {
  const existing = await User.exists({ email });

  if (existing) {
    throw new ApiError(409, "Email is already registered");
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const user = await User.create({ name, email, passwordHash });

    return toPublicUser(user);
  } catch (error) {
    // Race: two signups with the same email passed the check above
    if (error.code === 11000) {
      throw new ApiError(409, "Email is already registered");
    }

    throw error;
  }
};

// Compared against when the email is unknown, so response time does not
// reveal whether an account exists.
const DUMMY_HASH = bcrypt.hashSync("dummy-password", SALT_ROUNDS);

const buildSession = async (user, family) => ({
  user: toPublicUser(user),
  accessToken: signAccessToken(user),
  refreshToken: await issueRefreshToken(user, family),
});

export const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+passwordHash");

  const passwordOk = await bcrypt.compare(
    password,
    user?.passwordHash ?? DUMMY_HASH
  );

  if (!user || !passwordOk || !user.isActive) {
    throw new ApiError(401, "Invalid email or password");
  }

  return buildSession(user, crypto.randomUUID());
};

export const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, "Refresh token missing");
  }

  const record = await consumeRefreshToken(refreshToken);
  const user = await User.findById(record.user);

  if (!user || !user.isActive) {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  return buildSession(user, record.family);
};

export const logout = async (refreshToken) => {
  if (refreshToken) await revokeRefreshToken(refreshToken);
};

export const logoutAll = async (userId) => {
  await revokeAllUserTokens(userId);
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    throw new ApiError(401, "User no longer exists");
  }

  return toPublicUser(user);
};
