import { Router } from "express";
import { z } from "zod";

import validate from "../../middleware/validate.middleware.js";
import authenticate from "../../middleware/authenticate.middleware.js";
import { signupSchema, loginSchema } from "./auth.validator.js";
import * as controller from "./auth.controller.js";

const router = Router();

// validate() checks { body, query, params }, so nest the body schema
router.post(
  "/signup",
  validate(z.object({ body: signupSchema })),
  controller.signup
);
router.post(
  "/login",
  validate(z.object({ body: loginSchema })),
  controller.login
);
router.post("/refresh", controller.refresh);
router.post("/logout", controller.logout);
router.post("/logout-all", authenticate, controller.logoutAll);
router.get("/me", authenticate, controller.me);

export default router;
