
import mongoose from "mongoose";

// 1. Validate Reservation ID
export const validateReservationId = (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid reservation ID."
        });
    }

    next();
};

// 2. Validate Book ID
export const validateBookId = (req, res, next) => {
    const bookId = req.params.bookId || req.body?.bookId;

    if (!mongoose.isValidObjectId(bookId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid book ID."
        });
    }

    next();
};

// 3. Validate Student ID (MongoDB ObjectId)
export const validateStudentId = (req, res, next) => {
    const { studentId } = req.params;

    if (!mongoose.isValidObjectId(studentId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid student ID."
        });
    }

    next();
};

// 4. Validate Reservation Status
export const validateReservationStatus = (req, res, next) => {
    const validStatuses = [
        "pending",
        "approved",
        "ready_for_collection",
        "fulfilled",
        "rejected",
        "cancelled",
        "expired"
    ];

    const { status } = req.params;

    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid reservation status."
        });
    }

    next();
};

// 5. Validate Rejection Reason
export const validateRejectReservation = (req, res, next) => {
    const { reason } = req.body || {};

    if (reason !== undefined && typeof reason !== "string") {
        return res.status(400).json({
            success: false,
            message: "Rejection reason must be a string."
        });
    }

    next();
};
