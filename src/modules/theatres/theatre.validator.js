import { z } from "zod";

import { objectId } from "../../utils/zod.js";

const theatreBody = z.object({
  name: z.string().trim().min(2).max(100),
  city: z.string().trim().min(1).max(60),
  address: z.string().trim().min(1).max(300),
  pincode: z.string().trim().max(12),
  phone: z.string().trim().max(20),
  isActive: z.boolean(),
});

export const createTheatreSchema = z.object({
  body: theatreBody
    .partial()
    .required({ name: true, city: true, address: true })
    // New theatres are always created active; archiving is a separate action
    .omit({ isActive: true }),
});

export const updateTheatreSchema = z.object({
  params: z.object({ id: objectId("theatre id") }),
  body: theatreBody
    .partial()
    .refine((b) => Object.keys(b).length > 0, "Provide at least one field"),
});

export const theatreIdSchema = z.object({
  params: z.object({ id: objectId("theatre id") }),
});
