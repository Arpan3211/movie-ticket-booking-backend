import { z } from "zod";

import { ROLE_VALUES } from "../../constants/roles.js";

export const updateRoleSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid user id"),
  }),
  body: z.object({
    role: z.enum(ROLE_VALUES),
  }),
});
