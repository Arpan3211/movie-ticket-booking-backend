import { z } from "zod";

import { MOVIE_FORMATS } from "../../constants/movie.js";
import {
  SEAT_CATEGORY_VALUES,
  SEAT_LAYOUT_LIMITS,
} from "../../constants/theatre.js";
import { objectId } from "../../utils/zod.js";

const gaps = z.array(z.number().int()).max(SEAT_LAYOUT_LIMITS.MAX_COLUMNS);

// Shape only. Seat rules (unique labels, gaps in range, seat cap) are checked
// by validateLayout() in the service so create and update share one source.
const layoutSchema = z
  .object({
    columns: z.number().int(),
    // Explicit rows, front to back...
    rows: z
      .array(
        z.object({
          label: z.string().trim().min(1).max(2),
          category: z.enum(SEAT_CATEGORY_VALUES),
          gaps: gaps.optional(),
        })
      )
      .max(SEAT_LAYOUT_LIMITS.MAX_ROWS)
      .optional(),
    // ...or blocks of rows, e.g. [{ category: "REGULAR", rows: 6 }, ...]
    sections: z
      .array(
        z.object({
          category: z.enum(SEAT_CATEGORY_VALUES),
          rows: z.number().int().min(1).max(SEAT_LAYOUT_LIMITS.MAX_ROWS),
          gaps: gaps.optional(),
        })
      )
      .max(SEAT_LAYOUT_LIMITS.MAX_ROWS)
      .optional(),
  })
  .refine((l) => Boolean(l.rows) !== Boolean(l.sections), {
    message: "Provide either rows or sections, not both",
  });

const screenBody = z.object({
  name: z.string().trim().min(1).max(60),
  formats: z.array(z.enum(MOVIE_FORMATS)).min(1).max(MOVIE_FORMATS.length),
  layout: layoutSchema,
  isActive: z.boolean(),
});

const theatreParam = { theatreId: objectId("theatre id") };

export const createScreenSchema = z.object({
  params: z.object(theatreParam),
  body: screenBody
    .partial()
    .required({ name: true, layout: true })
    .omit({ isActive: true }),
});

export const updateScreenSchema = z.object({
  params: z.object({ ...theatreParam, id: objectId("screen id") }),
  body: screenBody
    .partial()
    .refine((b) => Object.keys(b).length > 0, "Provide at least one field"),
});

export const screenIdSchema = z.object({
  params: z.object({ ...theatreParam, id: objectId("screen id") }),
});

export const listScreensSchema = z.object({
  params: z.object(theatreParam),
});
