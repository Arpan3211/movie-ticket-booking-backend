import mongoose from "mongoose";

import { MOVIE_FORMATS } from "../../constants/movie.js";
import { SEAT_CATEGORY_VALUES } from "../../constants/theatre.js";
import { countSeats, validateLayout } from "./seat-layout.js";

const rowSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, uppercase: true, trim: true },
    category: { type: String, enum: SEAT_CATEGORY_VALUES, required: true },
    // Columns with no seat in this row (aisles). See seat-layout.js
    gaps: { type: [Number], default: [] },
  },
  { _id: false }
);

const screenSchema = new mongoose.Schema(
  {
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Theatre",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Screen name is required"],
      trim: true,
      maxlength: 60,
    },
    // Formats this screen can show; a show picks one of them
    formats: { type: [{ type: String, enum: MOVIE_FORMATS }], default: ["2D"] },

    layout: {
      type: new mongoose.Schema(
        {
          columns: { type: Number, required: true },
          // Ordered front (screen side) to back
          rows: { type: [rowSchema], required: true },
        },
        { _id: false }
      ),
      required: [true, "Seat layout is required"],
      validate: {
        validator: (layout) =>
          validateLayout(layout?.toObject?.() ?? layout).length === 0,
        message: (props) =>
          validateLayout(props.value?.toObject?.() ?? props.value).join("; "),
      },
    },

    // Soft delete: shows and bookings will reference screens
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Computed on read so they can never go stale when the layout changes
screenSchema.virtual("seatCounts").get(function () {
  return this.layout ? countSeats(this.layout.toObject()) : null;
});

screenSchema.index({ theatre: 1, name: 1 }, { unique: true });

const Screen = mongoose.model("Screen", screenSchema);

export default Screen;
