
import {
    createRenewalService,
    getRenewalByIdService,
    getAllRenewalsService,
    getRenewalsByStudentService,
    getRenewalsByBorrowService,
    getRenewalsByStatusService,
    getRenewalHistoryService,
    countApprovedRenewalsService,
    checkPendingRenewalService,
    updateRenewalService,
    approveRenewalService,
    rejectRenewalService,
    cancelRenewalService,
    deleteRenewalService,
    getActiveRenewalsService
} from "../service/renewal.service.js";

// 1. Create Renewal
export const createRenewalController = async (req, res, next) => {
    try {
        const { requestedDays, borrowId } = req.body;
        const studentId = req.user.id;

        const createRenewal = await createRenewalService({
            studentId,
            borrowId,
            requestedDays
        });

        res.status(201).json({
            success: true,
            message: "Renewal is created successfully.",
            data: createRenewal
        });

    } catch (error) {
        next(error);
    }
};

// 2. Get Renewal By ID
export const getRenewalByIdController = async (req, res, next) => {
    try {
        const renewalId = req.params.id;

        const getRenewalById = await getRenewalByIdService(renewalId);

        res.status(200).json({
            success: true,
            message: "Renewal is retrieved successfully.",
            data: getRenewalById
        });

    } catch (error) {
        next(error);
    }
};

// 3. Get All Renewals
export const getAllRenewalsController = async (req, res, next) => {
    try {
        const getAllRenewals = await getAllRenewalsService();

        res.status(200).json({
            success: true,
            message: "All renewals retrieved successfully.",
            data: getAllRenewals
        });

    } catch (error) {
        next(error);
    }
};

// 4. Get Renewals By Student
export const getRenewalsByStudentController = async (req, res, next) => {
    try {
        const studentId = req.user.id;

        const getRenewalsByStudent = await getRenewalsByStudentService(studentId);

        res.status(200).json({
            success: true,
            message: "Your renewals retrieved successfully.",
            data: getRenewalsByStudent
        });

    } catch (error) {
        next(error);
    }
};

// 5. Get Renewals By Borrow
export const getRenewalsByBorrowController = async (req, res, next) => {
    try {
        const borrowId = req.params.borrowId;

        const getRenewalsByBorrow = await getRenewalsByBorrowService(borrowId);

        res.status(200).json({
            success: true,
            message: "Renewals retrieved successfully.",
            data: getRenewalsByBorrow
        });

    } catch (error) {
        next(error);
    }
};

// 6. Get Renewals By Status
export const getRenewalsByStatusController = async (req, res, next) => {
    try {
        const status = req.query.status;

        const getRenewalsByStatus = await getRenewalsByStatusService(status);

        res.status(200).json({
            success: true,
            message: "Renewals retrieved successfully.",
            data: getRenewalsByStatus
        });

    } catch (error) {
        next(error);
    }
};

// 7. Get Renewal History
export const getRenewalHistoryController = async (req, res, next) => {
    try {
        const studentId = req.user.id;

        const getRenewalHistory = await getRenewalHistoryService(studentId);

        res.status(200).json({
            success: true,
            message: "Renewal history retrieved successfully.",
            data: getRenewalHistory
        });

    } catch (error) {
        next(error);
    }
};

// 8. Count Approved Renewals
export const countApprovedRenewalsController = async (req, res, next) => {
    try {
        const studentId = req.user.id;

        const countApprovedRenewals = await countApprovedRenewalsService(studentId);

        res.status(200).json({
            success: true,
            message: "Approved renewals counted successfully.",
            data: countApprovedRenewals
        });

    } catch (error) {
        next(error);
    }
};

// 9. Check Pending Renewal
export const checkPendingRenewalController = async (req, res, next) => {
    try {
        const borrowId = req.params.borrowId;
        const studentId = req.user.id;

        const checkedRenewal = await checkPendingRenewalService(
            borrowId,
            studentId
        );

        res.status(200).json({
            success: true,
            message: "Pending renewal checked successfully.",
            data: checkedRenewal
        });

    } catch (error) {
        next(error);
    }
};

// 10. Update Renewal
export const updateRenewalController = async (req, res, next) => {
    try {
        const id = req.params.id;
        const data = req.body;

        const updatedRenewal = await updateRenewalService(id, data);

        res.status(200).json({
            success: true,
            message: "Renewal updated successfully.",
            data: updatedRenewal
        });

    } catch (error) {
        next(error);
    }
};

// 11. Approve Renewal
export const approveRenewalController = async (req, res, next) => {
    try {
        const id = req.params.id;
        const adminId = req.user.id;

        const approvedRenewal = await approveRenewalService(id, adminId);

        res.status(200).json({
            success: true,
            message: "Renewal approved successfully.",
            data: approvedRenewal
        });

    } catch (error) {
        next(error);
    }
};

// 12. Reject Renewal
export const rejectRenewalController = async (req, res, next) => {
    try {
        const id = req.params.id;
        const adminId = req.user.id;
        const { rejectionReason = null } = req.body;

        const rejectedRenewal = await rejectRenewalService(
            id,
            adminId,
            rejectionReason
        );

        res.status(200).json({
            success: true,
            message: "Renewal rejected successfully.",
            data: rejectedRenewal
        });

    } catch (error) {
        next(error);
    }
};

// 13. Cancel Renewal
export const cancelRenewalController = async (req, res, next) => {
    try {
        const id = req.params.id;
        const studentId = req.user.id;

        const cancelledRenewal = await cancelRenewalService(id, studentId);

        res.status(200).json({
            success: true,
            message: "Renewal cancelled successfully.",
            data: cancelledRenewal
        });

    } catch (error) {
        next(error);
    }
};

// 14. Delete Renewal
export const deleteRenewalController = async (req, res, next) => {
    try {
        const deletedRenewal = await deleteRenewalService(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Renewal deleted successfully.",
            data: deletedRenewal
        });
    } catch (error) {
        next(error);
    }
};

// 15. Get Active Renewals
export const getActiveRenewalsController = async (req, res, next) => {
    try {
        const activeRenewals = await getActiveRenewalsService();

        res.status(200).json({
            success: true,
            message: "Active renewals retrieved successfully.",
            data: activeRenewals
        });

    } catch (error) {
        next(error);
    }
};
