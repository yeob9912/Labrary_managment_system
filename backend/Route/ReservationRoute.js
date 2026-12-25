
import express from "express";

import {
    createReservationController,
    getReservationByIdController,
    getAllReservationsController,
    getReservationsByStudentIdController,
    getReservationsByBookIdController,
    cancelReservationController,
    approveReservationController,
    rejectReservationController,
    getReservationsByStatusController,
    checkReservationEligibilityController,
    checkExistingReservationController,
    fulfillReservationController,
    hideReservationRecordController,
    unhideReservationRecordController,
    deleteReservationPermanentlyController,
    getHiddenReservationsController,
    getReservationsByStudentIdAndBookIdController
} from "../controller/reservationController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/authorizeRoles.js";

import {
    validateReservationId,
    validateBookId,
    validateStudentId,
    validateReservationStatus,
    validateRejectReservation
} from "../middleware/reservationValidationMiddleware.js";

const router = express.Router();

// ========================================
// STUDENT ROUTES
// ========================================

// Create reservation
router.post(
    "/",
    authMiddleware,
    authorizeRoles("student"),
    validateBookId,
    createReservationController
);

// Cancel own reservation
router.patch(
    "/:id/cancel",
    authMiddleware,
    authorizeRoles("student"),
    validateReservationId,
    cancelReservationController
);

// Check reservation eligibility
router.get(
    "/eligibility/:bookId",
    authMiddleware,
    authorizeRoles("student"),
    validateBookId,
    checkReservationEligibilityController
);

// Check existing reservation
router.get(
    "/existing/:bookId",
    authMiddleware,
    authorizeRoles("student"),
    validateBookId,
    checkExistingReservationController
);

// Get own reservations for a specific book
router.get(
    "/my/book/:bookId",
    authMiddleware,
    authorizeRoles("student"),
    validateBookId,
    getReservationsByStudentIdAndBookIdController
);


// ========================================
// ADMIN ROUTES
// ========================================

// Get all visible reservations
router.get(
    "/",
    authMiddleware,
    authorizeRoles("admin"),
    getAllReservationsController
);

// Get reservations by status
router.get(
    "/status/:status",
    authMiddleware,
    authorizeRoles("admin"),
    validateReservationStatus,
    getReservationsByStatusController
);

// Get reservations by book
router.get(
    "/book/:bookId",
    authMiddleware,
    authorizeRoles("admin"),
    validateBookId,
    getReservationsByBookIdController
);

// Get reservations by student
router.get(
    "/student/:studentId",
    authMiddleware,
    authorizeRoles("admin"),
    validateStudentId,
    getReservationsByStudentIdController
);

// Get hidden reservations
router.get(
    "/hidden",
    authMiddleware,
    authorizeRoles("admin"),
    getHiddenReservationsController
);

// Approve reservation
router.patch(
    "/:id/approve",
    authMiddleware,
    authorizeRoles("admin"),
    validateReservationId,
    approveReservationController
);

// Reject reservation
router.patch(
    "/:id/reject",
    authMiddleware,
    authorizeRoles("admin"),
    validateReservationId,
    validateRejectReservation,
    rejectReservationController
);

// Fulfill reservation
router.patch(
    "/:id/fulfill",
    authMiddleware,
    authorizeRoles("admin"),
    validateReservationId,
    fulfillReservationController
);

// Hide reservation
router.patch(
    "/:id/hide",
    authMiddleware,
    authorizeRoles("admin"),
    validateReservationId,
    hideReservationRecordController
);

// Unhide reservation
router.patch(
    "/:id/unhide",
    authMiddleware,
    authorizeRoles("admin"),
    validateReservationId,
    unhideReservationRecordController
);

// Permanently delete reservation
router.delete(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    validateReservationId,
    deleteReservationPermanentlyController
);

// Get reservation by ID
router.get(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    validateReservationId,
    getReservationByIdController
);

export default router;
