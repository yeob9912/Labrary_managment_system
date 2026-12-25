
import Renewal from "../model/renewal.model.js";

// 1. Create a new renewal request
export const createRenewalRepository = async (data) => {
    return await Renewal.create(data);
};

// 2. Get one renewal by its ID
export const getRenewalByIdRepository = async (id) => {
    return await Renewal.findById(id);
};

// 3. Get all renewal records
export const getAllRenewalsRepository = async () => {
    return await Renewal.find();
};

// 4. Get all renewals belonging to a particular student
export const getRenewalsByStudentRepository = async (studentId) => {
    return await Renewal.find({ studentId });
};

// 5. Get all renewals associated with a borrowing record
export const getRenewalsByBorrowRepository = async (borrowId) => {
    return await Renewal.find({ borrowId });
};

// 6. Get renewals according to their status
export const getRenewalsByStatusRepository = async (status) => {
    return await Renewal.find({ status });
};

// 7. Get a student's renewal history, newest first
export const getRenewalHistoryRepository = async (studentId) => {
    return await Renewal.find({ studentId }).sort({ createdAt: -1 });
};

// 8. Count approved renewals belonging to a student
export const countApprovedRenewalsRepository = async (studentId) => {
    return await Renewal.countDocuments({
        studentId,
        status: "approved"
    });
};

// 9. Check whether a pending renewal already exists
// for a particular student and borrowing record
export const checkPendingRenewalRepository = async (borrowId, studentId) => {
    return await Renewal.findOne({
        borrowId,
        studentId,
        status: "pending"
    });
};

// 10. Update a renewal record by its ID
export const updateRenewalRepository = async (id, data) => {
    return await Renewal.findByIdAndUpdate(
        id,
        data,
        {
            new: true,
            runValidators: true
        }
    );
};

// 11. Approve a renewal request
export const approveRenewalRepository = async (
    id,
    adminId,
    newDueDate
) => {
    return await Renewal.findByIdAndUpdate(
        id,
        {
            status: "approved",
            reviewedBy: adminId,
            reviewedAt: new Date(),
            newDueDate
        },
        {
            new: true,
            runValidators: true
        }
    );
};

// 12. Reject a renewal request
export const rejectRenewalRepository = async (
    id,
    adminId,
    rejectionReason = null
) => {
    return await Renewal.findByIdAndUpdate(
        id,
        {
            status: "rejected",
            reviewedBy: adminId,
            reviewedAt: new Date(),
            rejectionReason
        },
        {
            new: true,
            runValidators: true
        }
    );
};

// 13. Cancel a renewal request
export const cancelRenewalRepository = async (id, studentId) => {
    return await Renewal.findByIdAndUpdate(
        id,
        {
            status: "cancelled",
            cancelledBy: studentId,
            cancelledAt: new Date()
        },
        {
            new: true,
            runValidators: true
        }
    );
};

// 14. Permanently delete a renewal record
export const deleteRenewalRepository = async (id) => {
    return await Renewal.findByIdAndDelete(id);
};

// 15. Get pending and approved renewal records
export const getActiveRenewalsRepository = async () => {
    return await Renewal.find({
        status: { $in: ["pending", "approved"] }
    });
};
