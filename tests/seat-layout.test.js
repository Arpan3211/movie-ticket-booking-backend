import { test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import {
  buildLayout,
  countSeats,
  listSeats,
  validateLayout,
} from "../src/modules/theatres/seat-layout.js";
import Screen from "../src/modules/theatres/screen.model.js";
import Theatre from "../src/modules/theatres/theatre.model.js";

const sample = () =>
  buildLayout({
    columns: 10,
    sections: [
      { category: "REGULAR", rows: 3 },
      { category: "PREMIUM", rows: 2, gaps: [5, 6] },
      { category: "RECLINER", rows: 1, gaps: [1, 2, 9, 10] },
    ],
  });

test("buildLayout labels rows A.. front to back and keeps categories", () => {
  const layout = sample();

  assert.deepEqual(
    layout.rows.map((r) => r.label),
    ["A", "B", "C", "D", "E", "F"]
  );
  assert.equal(layout.rows[0].category, "REGULAR");
  assert.equal(layout.rows[5].category, "RECLINER");
});

test("countSeats skips gaps and totals per category", () => {
  const { total, byCategory } = countSeats(sample());

  assert.deepEqual(byCategory, { REGULAR: 30, PREMIUM: 16, RECLINER: 6 });
  assert.equal(total, 52);
});

test("listSeats keeps physical numbering across an aisle", () => {
  const ids = listSeats(sample())
    .filter((s) => s.row === "D")
    .map((s) => s.id);

  assert.deepEqual(ids, ["D1", "D2", "D3", "D4", "D7", "D8", "D9", "D10"]);
});

test("validateLayout rejects bad layouts", () => {
  const ok = sample();
  const cases = {
    "no rows": { columns: 5, rows: [] },
    "columns too big": { ...ok, columns: 41 },
    "duplicate row label": {
      columns: 5,
      rows: [
        { label: "A", category: "REGULAR", gaps: [] },
        { label: "A", category: "PREMIUM", gaps: [] },
      ],
    },
    "bad category": {
      columns: 5,
      rows: [{ label: "A", category: "VIP", gaps: [] }],
    },
    "gap outside columns": {
      columns: 5,
      rows: [{ label: "A", category: "REGULAR", gaps: [6] }],
    },
    "row with no seats": {
      columns: 2,
      rows: [{ label: "A", category: "REGULAR", gaps: [1, 2] }],
    },
    "lowercase label": {
      columns: 5,
      rows: [{ label: "a", category: "REGULAR", gaps: [] }],
    },
  };

  for (const [name, layout] of Object.entries(cases)) {
    assert.ok(validateLayout(layout).length > 0, `should reject: ${name}`);
  }
  assert.deepEqual(validateLayout(ok), []);
});

test("validateLayout enforces the seat cap", () => {
  assert.throws(
    () =>
      buildLayout({
        columns: 40,
        sections: [{ category: "REGULAR", rows: 26 }],
      }),
    /at most 1000 seats/
  );
});

test("Screen model validates the layout", () => {
  const theatre = new mongoose.Types.ObjectId();

  const good = new Screen({ theatre, name: "Screen 1", layout: sample() });
  assert.equal(good.validateSync(), undefined);
  assert.equal(good.toJSON().seatCounts.total, 52);

  const bad = new Screen({
    theatre,
    name: "Screen 2",
    layout: { columns: 5, rows: [{ label: "A", category: "VIP", gaps: [] }] },
  });
  assert.ok(bad.validateSync()?.errors, "invalid category must fail");

  const outOfRange = new Screen({
    theatre,
    name: "Screen 3",
    layout: {
      columns: 3,
      rows: [{ label: "A", category: "REGULAR", gaps: [9] }],
    },
  });
  assert.match(outOfRange.validateSync().errors.layout.message, /gaps outside/);

  assert.ok(
    new Screen({ theatre, name: "No layout" }).validateSync().errors.layout
  );
});

test("Theatre starts PENDING and requires owner, name, city, address", () => {
  const t = new Theatre({
    owner: new mongoose.Types.ObjectId(),
    name: "PVR Central",
    city: "Pune",
    address: "1 Main Road",
  });

  assert.equal(t.validateSync(), undefined);
  assert.equal(t.status, "PENDING");

  const errors = new Theatre({}).validateSync().errors;
  for (const field of ["owner", "name", "city", "address"]) {
    assert.ok(errors[field], `${field} should be required`);
  }
  assert.ok(
    new Theatre({ ...t.toObject(), status: "LIVE" }).validateSync().errors
      .status
  );
});
