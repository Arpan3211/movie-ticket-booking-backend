import { Router } from "express";

import authenticate from "../../middleware/authenticate.middleware.js";
import authorize from "../../middleware/authorize.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { ROLES } from "../../constants/roles.js";
import { updateRoleSchema } from "./user.validator.js";
import * as controller from "./user.controller.js";

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN));

router.get("/", controller.listUsers);
router.patch("/:id/role", validate(updateRoleSchema), controller.updateRole);

export default router;
