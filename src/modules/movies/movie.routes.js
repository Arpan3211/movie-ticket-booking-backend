import { Router } from "express";

import authenticate from "../../middleware/authenticate.middleware.js";
import authorize from "../../middleware/authorize.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { ROLES } from "../../constants/roles.js";
import {
  createMovieSchema,
  listMoviesSchema,
  movieIdSchema,
  updateMovieSchema,
} from "./movie.validator.js";
import * as controller from "./movie.controller.js";

const router = Router();

// Admin management. Public browsing (now showing, search) comes with shows.
router.use(authenticate, authorize(ROLES.ADMIN));

router.post("/", validate(createMovieSchema), controller.createMovie);
router.get("/", validate(listMoviesSchema), controller.listMovies);
router.get("/:id", validate(movieIdSchema), controller.getMovie);
router.patch("/:id", validate(updateMovieSchema), controller.updateMovie);
router.delete("/:id", validate(movieIdSchema), controller.archiveMovie);

export default router;
