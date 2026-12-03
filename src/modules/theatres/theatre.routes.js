import { Router } from "express";

import authenticate from "../../middleware/authenticate.middleware.js";
import authorize from "../../middleware/authorize.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { ROLES } from "../../constants/roles.js";
import {
  createTheatreSchema,
  theatreIdSchema,
  updateTheatreSchema,
} from "./theatre.validator.js";
import {
  createScreenSchema,
  listScreensSchema,
  screenIdSchema,
  updateScreenSchema,
} from "./screen.validator.js";
import * as controller from "./theatre.controller.js";

const router = Router();

// Theatre owners manage only their own theatres and screens
router.use(authenticate, authorize(ROLES.OWNER));

router.post("/", validate(createTheatreSchema), controller.createTheatre);
router.get("/", controller.listTheatres);
router.get("/:id", validate(theatreIdSchema), controller.getTheatre);
router.patch("/:id", validate(updateTheatreSchema), controller.updateTheatre);
router.delete("/:id", validate(theatreIdSchema), controller.archiveTheatre);

router.post(
  "/:theatreId/screens",
  validate(createScreenSchema),
  controller.createScreen
);
router.get(
  "/:theatreId/screens",
  validate(listScreensSchema),
  controller.listScreens
);
router.get(
  "/:theatreId/screens/:id",
  validate(screenIdSchema),
  controller.getScreen
);
router.patch(
  "/:theatreId/screens/:id",
  validate(updateScreenSchema),
  controller.updateScreen
);
router.delete(
  "/:theatreId/screens/:id",
  validate(screenIdSchema),
  controller.archiveScreen
);

export default router;
