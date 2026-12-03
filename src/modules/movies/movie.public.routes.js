import { Router } from "express";

import validate from "../../middleware/validate.middleware.js";
import { movieIdSchema, publicListMoviesSchema } from "./movie.validator.js";
import * as controller from "./movie.controller.js";

const router = Router();

// "/filters" must be registered before "/:id"
router.get("/filters", controller.movieFilters);
router.get("/", validate(publicListMoviesSchema), controller.publicListMovies);
router.get("/:id", validate(movieIdSchema), controller.publicGetMovie);

export default router;
