import mongoose from "mongoose";

const submissionSchema = mongoose.Schema({
    fine: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Fine",
        required: true
    },

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    paymentMethod: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PaymentMethod",
        required: true
    },

    submittedAmount: {
        type: Number,
        required: true,
        min: 0.01
    },

    verifiedAmount: {
        type: Number,
        default: null,
        min: 0
    },

    paymentProof: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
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
    }

}, { timestamps: true });

const Submission = mongoose.model("PaymentSubmission", submissionSchema);

export default Submission;