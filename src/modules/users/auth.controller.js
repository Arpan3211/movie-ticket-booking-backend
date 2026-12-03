import * as authService from "./auth.service.js";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import { env } from "../../config/env.js";

const REFRESH_COOKIE = "refreshToken";

const cookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: "strict",
  // Only sent to auth endpoints
  path: "/api/v1/auth",
};

const setRefreshCookie = (res, token) =>
  res.cookie(REFRESH_COOKIE, token, {
    ...cookieOptions,
    maxAge: env.REFRESH_TOKEN_TTL_SECONDS * 1000,
  });

const sendSession = (res, { user, accessToken, refreshToken }, message) => {
  setRefreshCookie(res, refreshToken);

  res.status(200).json(new ApiResponse(200, { user, accessToken }, message));
};

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.validatedData.body;

  const user = await authService.signup({ name, email, password });

  res
    .status(201)
    .json(new ApiResponse(201, { user }, "User registered successfully"));
});

export const login = asyncHandler(async (req, res) => {
  const session = await authService.login(req.validatedData.body);

  sendSession(res, session, "Logged in successfully");
});

export const refresh = asyncHandler(async (req, res) => {
  try {
    const session = await authService.refresh(req.cookies[REFRESH_COOKIE]);

    sendSession(res, session, "Token refreshed");
  } catch (error) {
    res.clearCookie(REFRESH_COOKIE, cookieOptions);
    throw error;
  }
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.cookies[REFRESH_COOKIE]);

  res.clearCookie(REFRESH_COOKIE, cookieOptions);
  res.status(200).json(new ApiResponse(200, null, "Logged out"));
});

export const logoutAll = asyncHandler(async (req, res) => {
  await authService.logoutAll(req.user.id);

  res.clearCookie(REFRESH_COOKIE, cookieOptions);
  res
    .status(200)
    .json(new ApiResponse(200, null, "Logged out from all devices"));
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);

  res.status(200).json(new ApiResponse(200, { user }));
});
