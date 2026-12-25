import mongoose from "mongoose";

const fineRuleSchema = new mongoose.Schema(
  {
    lateFeePerDay: {
      type: Number,
      default: 5,
      min: 0
    },

    lostBookFee: {
      type: Number,
      default: 100,
      min: 0
    },

    damageFee: {
      type: Number,
      default: 100,
      min: 0
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true }
);

const FineRule = mongoose.model("FineRule", fineRuleSchema);

export default FineRule;