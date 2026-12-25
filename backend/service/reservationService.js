
import {
    createReservation,
    getReservationById,
    getAllReservations,
    getReservationsByStudentId,
    getReservationsByBookId,
    deleteReservation,
    updateReservation,
    getReservationsByStatus,
    getActiveReservation,
    getHiddenReservations,
    getNextReservationInQueue,
    getReservationsByStudentIdAndBookId,
    countActiveReservations,
    hideReservation,
    unhideReservation,
    getOverdueReadyReservations
} from "../repository/reservationRepostory.js";

import { getUserById } from "../repository/userRepository.js";
import { getBookById } from "../repository/bookRepostory.js";
import { createBorrowService } from "../service/borrowService.js";
import mongoose from "mongoose";

/** Validate that an ID is a valid MongoDB ObjectId before querying. */
const assertValidObjectId = (id, label) => {
    if (!mongoose.isValidObjectId(id)) {
        throw new Error(`Invalid ${label} ID.`);
    }
};


// ============================================
// 1. CREATE RESERVATION
// ============================================

export const createReservationService = async (data) => {

    const { studentId, bookId } = data ?? {};

    assertValidObjectId(studentId, "student");
    assertValidObjectId(bookId, "book");

    // STEP 1: Check whether the student exists
    const existingUser = await getUserById(studentId);

    if (!existingUser) {
        throw new Error("User does not exist.");
    }

    // STEP 2: Check whether the student's account is active
    if (existingUser.status !== "active") {
        throw new Error("The user is not active.");
    }

    // STEP 3: Check whether the requested book exists
    const existingBook = await getBookById(bookId);

    if (!existingBook) {
        throw new Error("The book does not exist.");
    }

    // STEP 4: Check whether the user has the student role
    if (existingUser.role !== "student") {
        throw new Error("Only students can make reservations.");
    }

    // STEP 5: Check for an existing active reservation
    const activeReservation = await getActiveReservation(
        studentId,
        bookId
    );

    if (activeReservation) {
        throw new Error("You already have an active reservation.");
    }

    // STEP 6: Check maximum active reservation limit
    const maxLimit = 3;
    const maximumLimit = await countActiveReservations(studentId);

    if (maximumLimit >= maxLimit) {
        throw new Error("You have reached the maximum reservation limit.");
    }

    // STEP 7: Check book availability
    if (existingBook.availableCopies > 0) {
        throw new Error(
            "This book is currently available. You can borrow it instead."
        );
    }

    // STEP 8: Create reservation
    const newReservation = await createReservation({
        studentId,
        bookId
    });

    return newReservation;
};


// ============================================
// 2. GET RESERVATION BY ID
// ============================================

export const getReservationByIdService = async (id) => {

    assertValidObjectId(id, "reservation");

    const existingReservation = await getReservationById(id);

    if (!existingReservation) {
        throw new Error("The reservation does not exist.");
    }

    return existingReservation;
};


// ============================================
// 3. GET ALL RESERVATIONS
// ============================================

export const getAllReservationsService = async () => {

    const allReservations = await getAllReservations();

    return allReservations;
};


// ============================================
// 4. GET RESERVATIONS BY STUDENT ID
// ============================================

export const getReservationsByStudentIdService = async (studentId) => {

    assertValidObjectId(studentId, "student");

    const existingUser = await getUserById(studentId);

    if (!existingUser) {
        throw new Error("The student does not exist.");
    }

    const reservations = await getReservationsByStudentId(studentId);

    return reservations;
};


// ============================================
// 5. GET RESERVATIONS BY BOOK ID
// ============================================

export const getReservationsByBookIdService = async (bookId) => {

    assertValidObjectId(bookId, "book");

    const existingBook = await getBookById(bookId);

    if (!existingBook) {
        throw new Error("The book does not exist.");
    }

    const reservations = await getReservationsByBookId(bookId);

    return reservations;
};


// ============================================
// 6. UPDATE RESERVATION
// ============================================

export const updateReservationService = async (id, data) => {

    assertValidObjectId(id, "reservation");

    const existingReservation = await getReservationById(id);

    if (!existingReservation) {
        throw new Error("The reservation does not exist.");
    }

    const updated = await updateReservation(id, data);

    return updated;
};


// ============================================
// 7. CANCEL RESERVATION
// ============================================

export const cancelReservationService = async (id, studentId) => {

    assertValidObjectId(id, "reservation");
    assertValidObjectId(studentId, "student");

    const existingReservation = await getReservationById(id);

    if (!existingReservation) {
        throw new Error("The reservation does not exist.");
    }

    if (existingReservation.studentId.toString() !== studentId.toString()) {
        throw new Error("You are not authorized to cancel this reservation.");
    }

    const allowedStatuses = [
        "pending",
        "approved",
        "ready_for_collection"
    ];

    if (!allowedStatuses.includes(existingReservation.status)) {
        throw new Error("This reservation cannot be cancelled.");
    }

    const cancelledReservation = await updateReservation(id, {
        status: "cancelled",
        cancelledAt: new Date()
    });

    return cancelledReservation;
};


// ============================================
// 8. APPROVE RESERVATION
// ============================================

export const approveReservationService = async (id, adminId) => {

    assertValidObjectId(id, "reservation");
    assertValidObjectId(adminId, "admin");

    const existingReservation = await getReservationById(id);

    if (!existingReservation) {
        throw new Error("The reservation does not exist.");
    }

    if (existingReservation.status !== "pending") {
        throw new Error("The reservation cannot be approved.");
    }

    const approvedReservation = await updateReservation(id, {
        status: "approved",
        approvedBy: adminId,
        approvedAt: new Date()
    });

    return approvedReservation;
};


// ============================================
// 9. REJECT RESERVATION
// ============================================

export const rejectReservationService = async (id, adminId, reason) => {

    assertValidObjectId(id, "reservation");
    assertValidObjectId(adminId, "admin");

    const existingReservation = await getReservationById(id);

    if (!existingReservation) {
        throw new Error("The reservation does not exist.");
    }

    if (existingReservation.status !== "pending") {
        throw new Error("The reservation cannot be rejected.");
    }

    const rejectedReservation = await updateReservation(id, {
        status: "rejected",
        rejectedBy: adminId,
        rejectedAt: new Date(),
        rejectionReason: reason
    });

    return rejectedReservation;
};


// ============================================
// 10. GET RESERVATIONS BY STATUS
// ============================================

export const getReservationsByStatusService = async (status) => {

    const validStatuses = [
        "pending",
        "approved",
        "ready_for_collection",
        "fulfilled",
        "rejected",
        "cancelled",
        "expired"
    ];

    if (!validStatuses.includes(status)) {
        throw new Error("Invalid reservation status.");
    }

    const reservations = await getReservationsByStatus(status);

    if (reservations.length === 0) {
        throw new Error("No reservations found with this status.");
    }

    return reservations;
};


// ============================================
// 11. CHECK RESERVATION ELIGIBILITY
// ============================================

export const checkReservationEligibilityService = async (
    studentId,
    bookId
) => {

    assertValidObjectId(studentId, "student");
    assertValidObjectId(bookId, "book");

    const existingUser = await getUserById(studentId);

    if (!existingUser) {
        throw new Error("The user does not exist.");
    }

    if (existingUser.status !== "active") {
        throw new Error("You are not eligible for this service.");
    }

    if (existingUser.role !== "student") {
        throw new Error("You are not eligible.");
    }

    const existingBook = await getBookById(bookId);

    if (!existingBook) {
        throw new Error("The book does not exist.");
    }

    if (existingBook.availableCopies > 0) {
        throw new Error("The book is available. Create a borrow request.");
    }

    return true;
};


// ============================================
// 12. CHECK EXISTING RESERVATION
// ============================================

export const checkExistingReservationService = async (
    studentId,
    bookId
) => {

    assertValidObjectId(studentId, "student");
    assertValidObjectId(bookId, "book");

    const existingReservation = await getActiveReservation(
        studentId,
        bookId
    );

    if (!existingReservation) {
        return false;
    } else {
        return true;
    }
};


// ============================================
// 13. PROCESS RESERVATION QUEUE
// ============================================

export const processReservationQueueService = async (bookId) => {

    assertValidObjectId(bookId, "book");

    const existingBook = await getBookById(bookId);

    if (!existingBook) {
        throw new Error("The book does not exist.");
    }

    if (existingBook.availableCopies <= 0) {
        return null;
    }

    const nextReservation = await getNextReservationInQueue(bookId);

    if (!nextReservation) {
        return null;
    }

    // Example: 3-day collection period (policy not finalized)
    const collectionDeadline = new Date();
    collectionDeadline.setDate(collectionDeadline.getDate() + 3);

    const updatedReservation = await updateReservation(
        nextReservation._id,
        {
            status: "ready_for_collection",
            collectionDeadline
        }
    );

    return updatedReservation;
};


// ============================================
// 14. FULFILL RESERVATION
// ============================================

export const fulfillReservationService = async (id, adminId) => {

    assertValidObjectId(id, "reservation");
    assertValidObjectId(adminId, "admin");

    const existingReservation = await getReservationById(id);

    if (!existingReservation) {
        throw new Error("The reservation does not exist.");
    }

    const existingAdmin = await getUserById(adminId);

    if (!existingAdmin || existingAdmin.role !== "admin") {
        throw new Error("Only admins can fulfill reservations.");
    }

    if (existingReservation.status !== "ready_for_collection") {
        throw new Error("This reservation is not ready for collection.");
    }

    // Create Borrow record
    const newBorrow = await createBorrowService({
        studentId: existingReservation.studentId,
        bookId: existingReservation.bookId
    });

    // Update reservation as fulfilled
    const fulfilledReservation = await updateReservation(id, {
        status: "fulfilled",
        fulfilledBy: adminId,
        fulfilledAt: new Date(),
        borrowId: newBorrow._id
    });

    return fulfilledReservation;
};


// ============================================
// 15. HIDE RESERVATION RECORD
// ============================================

export const hideReservationRecordService = async (id) => {

    assertValidObjectId(id, "reservation");

    const existingReservation = await getReservationById(id);

    if (!existingReservation) {
        throw new Error("The reservation does not exist.");
    }

    if (existingReservation.isHidden === true) {
        throw new Error("This reservation is already hidden.");
    }

    const hiddenReservation = await hideReservation(id);

    return hiddenReservation;
};


// ============================================
// 16. UNHIDE RESERVATION RECORD
// ============================================

export const unhideReservationRecordService = async (id) => {

    assertValidObjectId(id, "reservation");

    const existingReservation = await getReservationById(id);

    if (!existingReservation) {
        throw new Error("The reservation does not exist.");
    }

    if (existingReservation.isHidden === false) {
        throw new Error("This reservation is not hidden.");
    }

    const unhiddenReservation = await unhideReservation(id);

    return unhiddenReservation;
};


// ============================================
// 17. DELETE RESERVATION PERMANENTLY
// ============================================

export const deleteReservationPermanentlyService = async (id) => {

    assertValidObjectId(id, "reservation");

    const existingReservation = await getReservationById(id);

    if (!existingReservation) {
        throw new Error("The reservation does not exist.");
    }

    if (existingReservation.borrowId) {
        throw new Error(
            "This reservation cannot be deleted because it has a linked Borrow record."
        );
    }

    const deletedReservation = await deleteReservation(id);

    return deletedReservation;
};


// ============================================
// 18. GET HIDDEN RESERVATIONS
// ============================================

export const getHiddenReservationsService = async () => {

    const hiddenReservations = await getHiddenReservations();

    return hiddenReservations;
};


// ============================================
// 19. GET RESERVATIONS BY STUDENT ID AND BOOK ID
// ============================================

export const getReservationsByStudentIdAndBookIdService = async (
    studentId,
    bookId
) => {

    assertValidObjectId(studentId, "student");
    assertValidObjectId(bookId, "book");

    const existingUser = await getUserById(studentId);

    if (!existingUser) {
        throw new Error("The student does not exist.");
    }

    const existingBook = await getBookById(bookId);

    if (!existingBook) {
        throw new Error("The book does not exist.");
    }

    const reservations = await getReservationsByStudentIdAndBookId(
        studentId,
        bookId
    );

    return reservations;
};


// ============================================
// 20. EXPIRE OVERDUE RESERVATIONS
// ============================================

export const expireOverdueReservationsService = async (
    currentDate = new Date()
) => {

    const overdueReservations = await getOverdueReadyReservations(currentDate);

    const expiredReservations = [];
    for (const reservation of overdueReservations) {
        const expired = await updateReservation(reservation._id, {
            status: "expired"
        });
        expiredReservations.push(expired);
    }

    return expiredReservations;
};
