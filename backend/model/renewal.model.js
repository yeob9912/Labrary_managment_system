
import mongoose from "mongoose";

const renewalSchema = new mongoose.Schema(
    {
        borrowId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Borrow",
            required: true
        },

        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        requestedDays: {
            type: Number,
            default: 7,
            min: 1,
            max: 7
        },

        previousDueDate: {
            type: Date,
            required: true
        },

        newDueDate: {
            type: Date,
            default: null
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected", "cancelled"],
            default: "pending"
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        reviewedAt: {
            type: Date,
            default: null
        },

        rejectionReason: {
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
        } ,
         reason:{
        type : String,

    },

    },
   
    { timestamps: true }
);

// Indexes
renewalSchema.index({ studentId: 1 });
renewalSchema.index({ borrowId: 1 });
renewalSchema.index({ status: 1 });

const Renewal = mongoose.model("Renewal", renewalSchema);

export default Renewal;
