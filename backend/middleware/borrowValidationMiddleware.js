
import mongoose from "mongoose";

// 1. Validate borrowing request data
export const validateCreateBorrow = (req, res, next) => {
    const { bookId } = req.body;

    // Check whether bookId is provided
    if (!bookId) {
        return res.status(400).json({
            success: false,
            message: "Book ID is required."
        });
    }

    // Check whether bookId is a valid MongoDB ObjectId
    if (!mongoose.isValidObjectId(bookId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid book ID."
        });
    }

    next();
};

// 2. Validate borrowing record ID
export const validateBorrowId = (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid borrowing record ID."
        });
    }

    next();
};

// 3. Validate borrowing status
export const validateBorrowStatus = (req, res, next) => {
    const allowedStatuses = [
        "pending",
        "approved",
        "rejected",
        "borrowed",
        "returned",
        "cancelled"
    ];

    const { status } = req.params;

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid borrowing status."
        });
    }

    next();
};
