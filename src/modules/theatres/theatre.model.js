import mongoose from "mongoose";

import {
  THEATRE_STATUS,
  THEATRE_STATUS_VALUES,
} from "../../constants/theatre.js";

const theatreSchema = new mongoose.Schema(
  {
    // The OWNER account that manages this theatre
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Theatre name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
      maxlength: 60,
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
      maxlength: 300,
    },
    pincode: { type: String, trim: true, maxlength: 12 },
    phone: { type: String, trim: true, maxlength: 20 },

    // New theatres go live only after admin approval
    status: {
      type: String,
      enum: THEATRE_STATUS_VALUES,
      default: THEATRE_STATUS.PENDING,
    },
    // Owner "delete" archives the theatre; shows/bookings keep referencing it
    isActive: { type: Boolean, default: true },

    // Why it was rejected or suspended, shown to the owner
    statusReason: { type: String, trim: true, maxlength: 500 },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date,
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// An owner can't register the same theatre name twice in a city
theatreSchema.index({ owner: 1, city: 1, name: 1 }, { unique: true });
// Browsing: approved theatres in a city
theatreSchema.index({ city: 1, status: 1 });

const Theatre = mongoose.model("Theatre", theatreSchema);

export default Theatre;
