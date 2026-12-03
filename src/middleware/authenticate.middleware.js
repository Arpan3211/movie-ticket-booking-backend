import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import User from "../modules/users/user.model.js";
import { verifyAccessToken } from "../modules/users/token.service.js";

// Verifies the access token, then loads the user so that role changes and
// deactivation take effect immediately instead of when the token expires.
const authenticate = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new ApiError(401, "Authentication required");
  }

  const payload = verifyAccessToken(token);
  const user = await User.findById(payload.sub).select("role isActive");

  if (!user || !user.isActive) {
    throw new ApiError(401, "User no longer exists or is deactivated");
  }

  req.user = { id: String(user._id), role: user.role };

  next();
});

export default authenticate;
