import mongoose from "mongoose";

const fineSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    borrow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Borrow",
      default: null
    },

    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true
    },

    fineType: {
      type: String,
      enum: ["late", "lost", "damage"],
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 0
    },

    reason: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["unpaid", "paid", "waived", "cancelled" , "partially_paid"],
      default: "unpaid"
    },

    waivedAmount: {
      type: Number,
      default: 0,
      min: 0
    },

    waiverReason: {
      type: String,
      default: null
    },

    waivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    waivedAt: {
      type: Date,
      default: null
    },

    cancelledReason: {
      type: String,
      default: null
    },

    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    cancelledAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

const Fine = mongoose.model("Fine", fineSchema);

export default Fine;