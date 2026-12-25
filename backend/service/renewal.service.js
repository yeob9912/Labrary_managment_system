
// Renewal Repository
import {
    createRenewalRepository,
    getRenewalByIdRepository,
    getAllRenewalsRepository,
    getRenewalsByStudentRepository,
    getRenewalsByBorrowRepository,
    getRenewalsByStatusRepository,
    getRenewalHistoryRepository,
    countApprovedRenewalsRepository,
    checkPendingRenewalRepository,
    updateRenewalRepository,
    approveRenewalRepository,
    rejectRenewalRepository,
    cancelRenewalRepository,
    deleteRenewalRepository,
    getActiveRenewalsRepository
} from "../repository/renewal.repository.js";

// Borrow Repository
import {
    getBorrowById,
    updateBorrow
} from "../repository/borrowRepository.js";
import { getUserById } from "../repository/userRepository.js";

// Mongoose
import mongoose from "mongoose";

export const createRenewalService = async (data) => {

    const {
        studentId,
        borrowId,
        requestedDays = 7
    } = data;

    // 1. Validate requested extension days
    if (
        !Number.isInteger(requestedDays) ||
        requestedDays < 1 ||
        requestedDays > 7
    ) {
        throw new Error("Requested days must be between 1 and 7.");
    }

    // 2. Check whether the student exists
    const existingUser = await getUserById(studentId);

    if (!existingUser) {
        throw new Error("The user does not exist.");
    }

    // 3. Check student role and status
    if (
        existingUser.role !== "student" ||
        existingUser.status !== "active"
    ) {
        throw new Error("You are not eligible to request renewal.");
    }

    // 4. Check whether the borrowing record exists
    const existingBorrow = await getBorrowById(borrowId);

    if (!existingBorrow) {
        throw new Error("The borrowing record does not exist.");
    }

    // 5. Confirm borrowing ownership
    if (
        existingBorrow.studentId.toString() !== studentId.toString()
    ) {
        throw new Error("This borrowing record does not belong to you.");
    }

    // 6. Check whether the book has already been returned
    if (existingBorrow.status === "returned") {
        throw new Error("A returned book cannot be renewed.");
    }

    // 7. Check approved renewal limit
    const countApprovedRenewals =
        await countApprovedRenewalsRepository(studentId);

    if (countApprovedRenewals >= 3) {
        throw new Error("You have reached the maximum of 3 approved renewals.");
    }

    // 8. Check existing pending request
    const existingPendingRenewal =
        await checkPendingRenewalRepository(borrowId, studentId);

    if (existingPendingRenewal) {
        throw new Error("You already have a pending renewal request for this book.");
    }

    // 9. Create renewal request
    const newRenewal = await createRenewalRepository({
        studentId,
        borrowId,
        requestedDays,
        previousDueDate: existingBorrow.dueDate
    });

    return newRenewal;
};

export const getRenewalByIdService = async (id) => {

    // 1. Validate the renewal ID
    if (!mongoose.isValidObjectId(id)) {
        throw new Error("Invalid renewal ID.");
    }

    // 2. Find the renewal
    const getRenewalById = await getRenewalByIdRepository(id);

    // 3. Check whether it exists
    if (!getRenewalById) {
        throw new Error("The renewal does not exist.");
    }

    // 4. Return the renewal
    return getRenewalById;
};


export const getAllRenewalsService=async()=>{
    const getAllRenewal= await getAllRenewalsRepository();
    return getAllRenewal; 
};

export const getRenewalsByStudentService = async (studentId) => {

    // 1. Validate student ID
    if (!mongoose.isValidObjectId(studentId)) {
        throw new Error("Invalid student ID.");
    }

    // 2. Check whether the student exists
    const existingStudent = await getUserById(studentId);

    if (!existingStudent) {
        throw new Error("The student does not exist.");
    }

    // 3. Retrieve the student's renewal records
    const getRenewalByStudent =
        await getRenewalsByStudentRepository(studentId);

    // 4. Return the records
    return getRenewalByStudent;
};

export const getRenewalsByBorrowService = async (borrowId) => {

    // 1. Validate borrow ID
    if (!mongoose.isValidObjectId(borrowId)) {
        throw new Error("Invalid borrow ID.");
    }

    // 2. Check whether the borrowing record exists
    const existingBorrow = await getBorrowById(borrowId);

    if (!existingBorrow) {
        throw new Error("The borrow record does not exist.");
    }

    // 3. Retrieve renewals associated with this borrow
    const getRenewalByBorrowId =
        await getRenewalsByBorrowRepository(borrowId);

    // 4. Return the records
    return getRenewalByBorrowId;
};

export const getRenewalsByStatusService = async (status) => {

    // 1. Define valid renewal statuses
    const validStatus = [
        "pending",
        "approved",
        "rejected",
        "cancelled"
    ];

    // 2. Validate the provided status
    if (!validStatus.includes(status)) {
        throw new Error("Invalid renewal status.");
    }

    // 3. Retrieve renewals by status
    const getRenewalByStatus =
        await getRenewalsByStatusRepository(status);

    // 4. Return the matching records
    return getRenewalByStatus;
};

export const getRenewalHistoryService = async (studentId) => {

    // 1. Validate student ID
    if (!mongoose.isValidObjectId(studentId)) {
        throw new Error("Invalid student ID.");
    }

    // 2. Check whether the student exists
    const existingUser = await getUserById(studentId);

    if (!existingUser) {
        throw new Error("The student does not exist.");
    }

    // 3. Retrieve renewal history
    const renewalHistory =
        await getRenewalHistoryRepository(studentId);

    // 4. Return renewal history
    return renewalHistory;
};

export const countApprovedRenewalsService = async (studentId) => {

    // 1. Validate student ID
    if (!mongoose.isValidObjectId(studentId)) {
        throw new Error("Invalid student ID.");
    }

    // 2. Check whether the student exists
    const existingUser = await getUserById(studentId);

    if (!existingUser) {
        throw new Error("The student does not exist.");
    }

    // 3. Count approved renewals
    const countRenewal =
        await countApprovedRenewalsRepository(studentId);

    // 4. Return the count
    return countRenewal;
};

export const checkPendingRenewalService = async (borrowId, studentId) => {

    // 1. Validate borrow ID
    if (!mongoose.isValidObjectId(borrowId)) {
        throw new Error("Invalid borrow ID.");
    }

    // 2. Validate student ID
    if (!mongoose.isValidObjectId(studentId)) {
        throw new Error("Invalid student ID.");
    }

    // 3. Check whether the student exists
    const existingUser = await getUserById(studentId);

    if (!existingUser) {
        throw new Error("The student does not exist.");
    }

    // 4. Check whether the borrow record exists
    const existingBorrow = await getBorrowById(borrowId);

    if (!existingBorrow) {
        throw new Error("The borrow record does not exist.");
    }

    // 5. Check for an existing pending renewal
    const checkPending =
        await checkPendingRenewalRepository(borrowId, studentId);

    // 6. Return the result
    return checkPending;
};

export const updateRenewalService = async (id, data) => {

    // 1. Validate renewal ID
    if (!mongoose.isValidObjectId(id)) {
        throw new Error("Invalid renewal ID.");
    }

    // 2. Check whether the renewal exists
    const existingRenewal = await getRenewalByIdRepository(id);

    if (!existingRenewal) {
        throw new Error("The renewal does not exist.");
    }

    // 3. Only pending renewals can be updated
    if (existingRenewal.status !== "pending") {
        throw new Error("This renewal is not eligible for updating.");
    }

    // 4. Update the renewal
    const updatedRenewal = await updateRenewalRepository(id, data);

    // 5. Return updated renewal
    return updatedRenewal;
};

export const approveRenewalService = async (id, adminId) => {

    // 1. Validate renewal ID
    if (!mongoose.isValidObjectId(id)) {
        throw new Error("Invalid renewal ID.");
    }

    // 2. Validate admin ID
    if (!mongoose.isValidObjectId(adminId)) {
        throw new Error("Invalid admin ID.");
    }

    // 3. Check whether renewal exists
    const existingRenewal = await getRenewalByIdRepository(id);

    if (!existingRenewal) {
        throw new Error("This renewal does not exist.");
    }

    // 4. Check renewal status
    if (existingRenewal.status !== "pending") {
        throw new Error("This renewal is not eligible for approval.");
    }

    // 5. Check admin
    const existingAdmin = await getUserById(adminId);

    if (!existingAdmin || existingAdmin.role !== "admin") {
        throw new Error("You are not eligible to approve renewals.");
    }

    // 6. Get borrowing record
    const existingBorrow = await getBorrowById(existingRenewal.borrowId);

    if (!existingBorrow) {
        throw new Error("The borrowing record does not exist.");
    }

    // 7. Check approved renewal limit
    const approvedCount =
        await countApprovedRenewalsRepository(existingRenewal.studentId);

    if (approvedCount >= 3) {
        throw new Error("The student has reached the maximum of 3 approved renewals.");
    }

    // 8. Calculate new due date
    const newDueDate = new Date(existingBorrow.dueDate);

    newDueDate.setDate(
        newDueDate.getDate() + existingRenewal.requestedDays
    );

    // 9. Update borrowing record
    await updateBorrow(existingBorrow._id, {
        dueDate: newDueDate
    });

    // 10. Approve renewal
    const approvedRenewal = await approveRenewalRepository(
        id,
        adminId,
        newDueDate
    );

    return approvedRenewal;
};

export const rejectRenewalService = async (
    id,
    adminId,
    rejectionReason = null
) => {

    // 1. Validate renewal ID
    if (!mongoose.isValidObjectId(id)) {
        throw new Error("Invalid renewal ID.");
    }

    // 2. Validate admin ID
    if (!mongoose.isValidObjectId(adminId)) {
        throw new Error("Invalid admin ID.");
    }

    // 3. Check whether renewal exists
    const existingRenewal = await getRenewalByIdRepository(id);

    if (!existingRenewal) {
        throw new Error("The renewal does not exist.");
    }

    // 4. Only pending renewals can be rejected
    if (existingRenewal.status !== "pending") {
        throw new Error("Only pending renewals can be rejected.");
    }

    // 5. Reject renewal
    const rejectedRenewal = await rejectRenewalRepository(
        id,
        adminId,
        rejectionReason
    );

    // 6. Return rejected renewal
    return rejectedRenewal;
};

export const cancelRenewalService = async (id, studentId) => {

    // 1. Validate renewal ID
    if (!mongoose.isValidObjectId(id)) {
        throw new Error("Invalid renewal ID.");
    }

    // 2. Validate student ID
    if (!mongoose.isValidObjectId(studentId)) {
        throw new Error("Invalid student ID.");
    }

    // 3. Check whether renewal exists
    const existingRenewal = await getRenewalByIdRepository(id);

    if (!existingRenewal) {
        throw new Error("The renewal does not exist.");
    }

    // 4. Check ownership
    if (existingRenewal.studentId.toString() !== studentId.toString()) {
        throw new Error("This renewal does not belong to you.");
    }

    // 5. Only pending renewals can be cancelled
    if (existingRenewal.status !== "pending") {
        throw new Error("Only pending renewals can be cancelled.");
    }

    // 6. Cancel renewal
    const cancelledRenewal = await cancelRenewalRepository(
        id,
        studentId
    );

    // 7. Return cancelled renewal
    return cancelledRenewal;
}; 



export const deleteRenewalService = async (id) => {

    // 1. Validate renewal ID
    if (!mongoose.isValidObjectId(id)) {
        throw new Error("Invalid renewal ID.");
    }

    // 3. Check whether renewal exists
    const existingRenewal = await getRenewalByIdRepository(id);

    if (!existingRenewal) {
        throw new Error("The renewal does not exist.");
    }
 
    // 6. Cancel renewal
    const delteRenwwal = await deleteRenewalRepository(id);

    // 7. Return cancelled renewal
    return delteRenwwal;
};

export const getActiveRenewalsService = async () => {

    // 1. Retrieve active renewals
    const getActiveRenewal = await getActiveRenewalsRepository();

    // 2. Return active renewals
    return getActiveRenewal;
};