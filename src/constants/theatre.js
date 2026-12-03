export const SEAT_CATEGORIES = Object.freeze({
  REGULAR: "REGULAR",
  PREMIUM: "PREMIUM",
  RECLINER: "RECLINER",
});

export const SEAT_CATEGORY_VALUES = Object.values(SEAT_CATEGORIES);

// New theatres start PENDING and go live only after an admin approves them.
// SUSPENDED lets an admin take a live theatre offline without deleting it.
export const THEATRE_STATUS = Object.freeze({
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  SUSPENDED: "SUSPENDED",
});

export const THEATRE_STATUS_VALUES = Object.values(THEATRE_STATUS);

// Physical limits for a single screen's seat grid
export const SEAT_LAYOUT_LIMITS = Object.freeze({
  MAX_ROWS: 26, // rows are labelled A-Z
  MAX_COLUMNS: 40,
  MAX_SEATS: 1000,
});
