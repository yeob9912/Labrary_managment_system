
import mongoose from "mongoose";

const borrowSchema = new mongoose.Schema({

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

    // Date the student submits the request
    requestDate: {
        type: Date,
        default: Date.now
    },

    // Date the admin actually issues the book
    borrowDate: {
        type: Date,
        default: null
    },

    // Expected return date (14 days after borrowing)
    dueDate: {
        type: Date,
        default: null
    },

    // Actual date the book is returned
    returnDate: {
        type: Date,
        default: null
    },

    status: {
        type: String,
        enum: [
            "pending",
            "approved",
            "rejected",
            "borrowed",
            "returned",
            "cancelled"
        ],
        default: "pending"
    },

    renewalCount: {
        type: Number,
        default: 0,
        min: 0
    },

    hiddenFromStudent: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

const Borrow = mongoose.model("Borrow", borrowSchema);

export default Borrow;
