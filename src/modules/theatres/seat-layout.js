import {
  SEAT_CATEGORY_VALUES,
  SEAT_LAYOUT_LIMITS,
} from "../../constants/theatre.js";

/*
 * Seat layout of one screen.
 *
 *   { columns: 12,
 *     rows: [ { label: "A", category: "REGULAR",  gaps: [] },
 *             { label: "B", category: "PREMIUM",  gaps: [6, 7] },   // aisle
 *             { label: "C", category: "RECLINER", gaps: [1, 2, 11, 12] } ] }
 *
 * - `rows` are ordered front (screen side) to back.
 * - Each row has one category, so pricing is "per category" as in the brief.
 * - Seats are numbered by column (1..columns). A column listed in `gaps` has no
 *   seat in that row (aisle / wheelchair space) and its number is skipped, so
 *   the seat map keeps its physical alignment. Seat ids look like "B3".
 */

const ROW_LABEL = /^[A-Z]$/;

// Returns a list of human-readable problems; empty means the layout is valid.
export const validateLayout = (layout) => {
  const errors = [];
  const { MAX_ROWS, MAX_COLUMNS, MAX_SEATS } = SEAT_LAYOUT_LIMITS;

  if (!layout || typeof layout !== "object") {
    return ["Seat layout is required"];
  }

  const { columns, rows } = layout;

  if (!Number.isInteger(columns) || columns < 1 || columns > MAX_COLUMNS) {
    errors.push(`columns must be a whole number from 1 to ${MAX_COLUMNS}`);
  }

  if (!Array.isArray(rows) || rows.length < 1 || rows.length > MAX_ROWS) {
    errors.push(`rows must contain 1 to ${MAX_ROWS} rows`);

    return errors;
  }

  const seen = new Set();

  for (const row of rows) {
    const label = row?.label;

    if (typeof label !== "string" || !ROW_LABEL.test(label)) {
      errors.push(`Row label "${label}" must be a single letter A-Z`);
      continue;
    }

    if (seen.has(label)) errors.push(`Row ${label} is listed twice`);
    seen.add(label);

    if (!SEAT_CATEGORY_VALUES.includes(row.category)) {
      errors.push(`Row ${label} has an invalid seat category`);
    }

    const gaps = row.gaps ?? [];

    if (
      !Array.isArray(gaps) ||
      gaps.some((g) => !Number.isInteger(g) || g < 1 || g > columns)
    ) {
      errors.push(`Row ${label} has gaps outside columns 1-${columns}`);
    } else if (new Set(gaps).size !== gaps.length) {
      errors.push(`Row ${label} lists the same gap twice`);
    } else if (Number.isInteger(columns) && gaps.length >= columns) {
      errors.push(`Row ${label} has no seats`);
    }
  }

  if (errors.length === 0) {
    const { total } = countSeats(layout);

    if (total > MAX_SEATS) {
      errors.push(
        `A screen can have at most ${MAX_SEATS} seats (got ${total})`
      );
    }
  }

  return errors;
};

// Every bookable seat, front to back, left to right. Assumes a valid layout.
export const listSeats = ({ columns, rows }) =>
  rows.flatMap((row) => {
    const gaps = new Set(row.gaps ?? []);
    const seats = [];

    for (let number = 1; number <= columns; number++) {
      if (gaps.has(number)) continue;

      seats.push({
        id: `${row.label}${number}`,
        row: row.label,
        number,
        category: row.category,
      });
    }

    return seats;
  });

export const countSeats = (layout) => {
  const byCategory = {};
  let total = 0;

  for (const seat of listSeats(layout)) {
    byCategory[seat.category] = (byCategory[seat.category] ?? 0) + 1;
    total++;
  }

  return { total, byCategory };
};

/*
 * Convenience builder: describe the screen in blocks, front to back.
 *   buildLayout({ columns: 12, sections: [
 *     { category: "REGULAR", rows: 6 },
 *     { category: "PREMIUM", rows: 3, gaps: [6, 7] },
 *     { category: "RECLINER", rows: 2, gaps: [1, 12] } ] })
 * Rows get labels A, B, C ... in order. Throws if the result is invalid.
 */
export const buildLayout = ({ columns, sections }) => {
  const rows = [];

  for (const { category, rows: count, gaps = [] } of sections) {
    for (let i = 0; i < count; i++) {
      rows.push({
        label: String.fromCharCode(65 + rows.length),
        category,
        gaps: [...gaps],
      });
    }
  }

  const layout = { columns, rows };
  const errors = validateLayout(layout);

  if (errors.length) throw new Error(errors.join("; "));

  return layout;
};
