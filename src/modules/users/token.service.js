import crypto from "node:crypto";
import jwt from "jsonwebtoken";

import RefreshToken from "./refresh-token.model.js";
import ApiError from "../../utils/ApiError.js";
import { env } from "../../config/env.js";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const signAccessToken = (user) =>
  jwt.sign({ role: user.role }, env.JWT_ACCESS_SECRET, {
    subject: String(user._id),
    expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
    algorithm: "HS256",
  });

export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    throw new ApiError(401, "Invalid or expired access token");
  }
};

export const issueRefreshToken = async (user, family) => {
  const token = crypto.randomBytes(48).toString("base64url");

  await RefreshToken.create({
    user: user._id,
    tokenHash: hashToken(token),
    family,
    expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_SECONDS * 1000),
  });

  return token;
};

// Rotation: a refresh token can be used exactly once. Presenting an already
// used token means it was likely stolen, so the whole family is revoked.
export const consumeRefreshToken = async (token) => {
  const tokenHash = hashToken(token);

  const record = await RefreshToken.findOneAndUpdate(
    { tokenHash, revokedAt: null, expiresAt: { $gt: new Date() } },
    { revokedAt: new Date() }
  );

  if (record) return record;

  const reused = await RefreshToken.findOne({ tokenHash });

  if (reused) {
    await RefreshToken.updateMany(
      { family: reused.family, revokedAt: null },
      { revokedAt: new Date() }
    );
  }

  throw new ApiError(401, "Invalid or expired refresh token");
};

export const revokeRefreshToken = async (token) => {
  await RefreshToken.updateOne(
    { tokenHash: hashToken(token), revokedAt: null },
    { revokedAt: new Date() }
  );
};

export const revokeAllUserTokens = async (userId) => {
  await RefreshToken.updateMany(
    { user: userId, revokedAt: null },
    { revokedAt: new Date() }
  );
};
