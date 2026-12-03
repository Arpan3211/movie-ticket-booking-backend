import { z } from "zod";

export const objectId = (label = "id") =>
  z.string().regex(/^[a-f\d]{24}$/i, `Invalid ${label}`);
