import mongoose from "mongoose";

const paymentSchema = mongoose.Schema({
    methodName: {
        type: String,
        required: true,
        trim: true
    },

    accountNumber: {
        type: String,
        required: true,
        trim: true
    },

    accountHolderName: {
        type: String,
        required: true,
        trim: true
    },

    isActive: {
        type: Boolean,
        default: true
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    }

}, { timestamps: true });

const PaymentMethod = mongoose.model("PaymentMethod", paymentSchema);

export default PaymentMethod;