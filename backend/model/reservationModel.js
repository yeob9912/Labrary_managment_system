
import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        bookId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Book",
            required: true
        },

        status: {
            type: String,
            enum: [
                "pending",
                "approved",
                "ready_for_collection",
                "fulfilled",
                "rejected",
                "cancelled",
                "expired"
            ],
            default: "pending",
            required: true
        },

        approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        approvedAt: {
            type: Date
        },

        rejectedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        rejectedAt: {
            type: Date
        },

        rejectionReason: {
            type: String,
            trim: true
        },

        collectionDeadline: {
            type: Date
        },

        fulfilledAt: {
            type: Date
        },

        fulfilledBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        borrowId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Borrow"
        },

        cancelledAt: {
            type: Date
        },

        isHidden: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Reservation = mongoose.model("Reservation", reservationSchema);

export default Reservation;
