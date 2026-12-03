import * as userService from "./user.service.js";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

export const listUsers = asyncHandler(async (req, res) => {
  const users = await userService.listUsers();

  res.status(200).json(new ApiResponse(200, { users }));
});

export const updateRole = asyncHandler(async (req, res) => {
  const { params, body } = req.validatedData;

  const user = await userService.updateRole({
    actorId: req.user.id,
    userId: params.id,
    role: body.role,
  });

  res.status(200).json(new ApiResponse(200, { user }, "Role updated"));
});
