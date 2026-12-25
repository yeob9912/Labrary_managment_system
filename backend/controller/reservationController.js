
import {
    createReservationService,
    getReservationByIdService,
    getAllReservationsService,
    getReservationsByStudentIdService,
    getReservationsByBookIdService,
    cancelReservationService,
    approveReservationService,
    rejectReservationService,
    getReservationsByStatusService,
    checkReservationEligibilityService,
    checkExistingReservationService,
    fulfillReservationService,
    hideReservationRecordService,
    unhideReservationRecordService,
    deleteReservationPermanentlyService,
    getHiddenReservationsService,
    getReservationsByStudentIdAndBookIdService,
    expireOverdueReservationsService
} from "../service/reservationService.js";


// 1. Create Reservation
export const createReservationController = async (req, res, next) => {
    try {
        const studentId = req.user.id;
        const bookId = req.body.bookId;

        const newReservation = await createReservationService({
            studentId,
            bookId
        });

        return res.status(201).json({
            success: true,
            message: "Your reservation was created successfully.",
            data: newReservation
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get Reservation By ID
export const getReservationByIdController = async (req, res, next) => {
    try {
        const reservationId = req.params.id;

        const reservation =
            await getReservationByIdService(reservationId);

        return res.status(200).json({
            success: true,
            message: "Reservation retrieved successfully.",
            data: reservation
        });

    } catch (error) {
        next(error);
    }
};


// 3. Get All Reservations
export const getAllReservationsController = async (req, res, next) => {
    try {
        const allReservations = await getAllReservationsService();

        return res.status(200).json({
            success: true,
            message: "All reservations retrieved successfully.",
            data: allReservations
        });

    } catch (error) {
        next(error);
    }
};


// 4. Get Reservations By Student ID
export const getReservationsByStudentIdController = async (req, res, next) => {
    try {
        const studentId = req.params.studentId;

        const reservations =
            await getReservationsByStudentIdService(studentId);

        return res.status(200).json({
            success: true,
            message: "Student reservations retrieved successfully.",
            data: reservations
        });

    } catch (error) {
        next(error);
    }
};


// 5. Get Reservations By Book ID
export const getReservationsByBookIdController = async (req, res, next) => {
    try {
        const bookId = req.params.bookId;

        const reservations =
            await getReservationsByBookIdService(bookId);

        return res.status(200).json({
            success: true,
            message: "Reservations for this book retrieved successfully.",
            data: reservations
        });

    } catch (error) {
        next(error);
    }
};


// 6. Cancel Reservation
export const cancelReservationController = async (req, res, next) => {
    try {
        const reservationId = req.params.id;
        const studentId = req.user.id;

        const cancelledReservation =
            await cancelReservationService(reservationId, studentId);

        return res.status(200).json({
            success: true,
            message: "Reservation cancelled successfully.",
            data: cancelledReservation
        });

    } catch (error) {
        next(error);
    }
};


// 7. Approve Reservation
export const approveReservationController = async (req, res, next) => {
    try {
        const reservationId = req.params.id;
        const adminId = req.user.id;

        const approvedReservation =
            await approveReservationService(reservationId, adminId);

        return res.status(200).json({
            success: true,
            message: "Reservation approved successfully.",
            data: approvedReservation
        });

    } catch (error) {
        next(error);
    }
};


// 8. Reject Reservation
export const rejectReservationController = async (req, res, next) => {
    try {
        const reservationId = req.params.id;
        const adminId = req.user.id;
        const reason = req.body.reason;

        const rejectedReservation =
            await rejectReservationService(reservationId, adminId, reason);

        return res.status(200).json({
            success: true,
            message: "Reservation rejected successfully.",
            data: rejectedReservation
        });

    } catch (error) {
        next(error);
    }
};


// 9. Get Reservations By Status
export const getReservationsByStatusController = async (req, res, next) => {
    try {
        const status = req.params.status;

        const reservations =
            await getReservationsByStatusService(status);

        return res.status(200).json({
            success: true,
            message: "Reservations retrieved successfully by status.",
            data: reservations
        });

    } catch (error) {
        next(error);
    }
};


// 10. Check Reservation Eligibility
export const checkReservationEligibilityController = async (req, res, next) => {
    try {
        const studentId = req.user.id;
        const bookId = req.body.bookId;

        const eligibility =
            await checkReservationEligibilityService(studentId, bookId);

        return res.status(200).json({
            success: true,
            message: "Reservation eligibility checked successfully.",
            data: eligibility
        });

    } catch (error) {
        next(error);
    }
};


// 11. Check Existing Reservation
export const checkExistingReservationController = async (req, res, next) => {
    try {
        const studentId = req.user.id;
        const bookId = req.body.bookId;

        const existingReservation =
            await checkExistingReservationService(studentId, bookId);

        return res.status(200).json({
            success: true,
            message: "Existing reservation checked successfully.",
            data: existingReservation
        });

    } catch (error) {
        next(error);
    }
};


// 12. Fulfill Reservation
export const fulfillReservationController = async (req, res, next) => {
    try {
        const reservationId = req.params.id;
        const adminId = req.user.id;

        const fulfilledReservation =
            await fulfillReservationService(reservationId, adminId);

        return res.status(200).json({
            success: true,
            message: "Reservation fulfilled successfully.",
            data: fulfilledReservation
        });

    } catch (error) {
        next(error);
    }
};


// 13. Hide Reservation Record
export const hideReservationRecordController = async (req, res, next) => {
    try {
        const reservationId = req.params.id;
        const adminId = req.user.id;

        const hiddenReservation =
            await hideReservationRecordService(reservationId, adminId);

        return res.status(200).json({
            success: true,
            message: "Reservation hidden successfully.",
            data: hiddenReservation
        });

    } catch (error) {
        next(error);
    }
};


// 14. Unhide Reservation Record
export const unhideReservationRecordController = async (req, res, next) => {
    try {
        const reservationId = req.params.id;
        const adminId = req.user.id;

        const unhiddenReservation =
            await unhideReservationRecordService(reservationId, adminId);

        return res.status(200).json({
            success: true,
            message: "Reservation unhidden successfully.",
            data: unhiddenReservation
        });

    } catch (error) {
        next(error);
    }
};


// 15. Delete Reservation Permanently
export const deleteReservationPermanentlyController = async (req, res, next) => {
    try {
        const reservationId = req.params.id;
        const adminId = req.user.id;

        const deletedReservation =
            await deleteReservationPermanentlyService(reservationId, adminId);

        return res.status(200).json({
            success: true,
            message: "Reservation deleted successfully.",
            data: deletedReservation
        });

    } catch (error) {
        next(error);
    }
};


// 16. Get Hidden Reservations
export const getHiddenReservationsController = async (req, res, next) => {
    try {
        const adminId = req.user.id;

        const hiddenReservations =
            await getHiddenReservationsService(adminId);

        return res.status(200).json({
            success: true,
            message: "Hidden reservations retrieved successfully.",
            data: hiddenReservations
        });

    } catch (error) {
        next(error);
    }
};


// 17. Get Reservations By Student ID And Book ID
export const getReservationsByStudentIdAndBookIdController = async (req, res, next) => {
    try {
        const studentId = req.user.id;
        const bookId = req.params.bookId;

        const reservations =
            await getReservationsByStudentIdAndBookIdService(studentId, bookId);

        return res.status(200).json({
            success: true,
            message: "Reservations retrieved successfully.",
            data: reservations
        });

    } catch (error) {
        next(error);
    }
};


// 18. Expire Overdue Reservations
export const expireOverdueReservationsController = async (req, res, next) => {
    try {
        const expiredReservations =
            await expireOverdueReservationsService();

        return res.status(200).json({
            success: true,
            message: "Overdue reservations processed successfully.",
            data: expiredReservations
        });

    } catch (error) {
        next(error);
    }
};
