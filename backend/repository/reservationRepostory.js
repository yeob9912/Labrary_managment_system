
import Reservation from "../model/reservationModel.js";


// ============================================
// 1. CREATE RESERVATION
// ============================================

export const createReservation = async (data) => {
    return await Reservation.create(data);
};


// ============================================
// 2. GET RESERVATION BY ID
// ============================================

export const getReservationById = async (id) => {
    return await Reservation.findById(id);
};


// ============================================
// 3. GET ALL VISIBLE RESERVATIONS
// ============================================

export const getAllReservations = async () => {
    return await Reservation.find({
        isHidden: false
    });
};


// ============================================
// 4. GET RESERVATIONS BY STUDENT ID
// ============================================

export const getReservationsByStudentId = async (studentId) => {
    return await Reservation.find({
        studentId,
        isHidden: false
    });
};


// ============================================
// 5. GET RESERVATIONS BY BOOK ID
// ============================================

export const getReservationsByBookId = async (bookId) => {
    return await Reservation.find({
        bookId,
        isHidden: false
    });
};


// ============================================
// 6. DELETE RESERVATION
// ============================================

export const deleteReservation = async (id) => {
    return await Reservation.findByIdAndDelete(id);
};


// ============================================
// 7. UPDATE RESERVATION
// ============================================

export const updateReservation = async (id, data) => {
    return await Reservation.findByIdAndUpdate(
        id,
        data,
        {
            new: true,
            runValidators: true
        }
    );
};


// ============================================
// 8. GET RESERVATIONS BY STATUS
// ============================================

export const getReservationsByStatus = async (status) => {
    return await Reservation.find({
        status,
        isHidden: false
    });
};


// ============================================
// 9. GET ACTIVE RESERVATION
// ============================================

export const getActiveReservation = async (studentId, bookId) => {
    return await Reservation.findOne({
        studentId,
        bookId,
        status: {
            $in: [
                "pending",
                "approved",
                "ready_for_collection"
            ]
        }
    });
};


// ============================================
// 10. GET HIDDEN RESERVATIONS
// ============================================

export const getHiddenReservations = async () => {
    return await Reservation.find({
        isHidden: true
    });
};


// ============================================
// 11. GET NEXT RESERVATION IN QUEUE (FIFO)
// ============================================

export const getNextReservationInQueue = async (bookId) => {
    return await Reservation.findOne({
        bookId,
        status: "approved"
    }).sort({
        createdAt: 1
    });
};


// ============================================
// 12. GET RESERVATIONS BY STUDENT ID AND BOOK ID
// ============================================

export const getReservationsByStudentIdAndBookId = async (
    studentId,
    bookId
) => {
    return await Reservation.find({
        studentId,
        bookId
    });
};


// ============================================
// 13. COUNT ACTIVE RESERVATIONS
// ============================================

export const countActiveReservations = async (studentId) => {
    return await Reservation.countDocuments({
        studentId,
        status: {
            $in: [
                "pending",
                "approved",
                "ready_for_collection"
            ]
        }
    });
};


// ============================================
// 14. HIDE RESERVATION
// ============================================

export const hideReservation = async (id) => {
    return await Reservation.findByIdAndUpdate(
        id,
        {
            isHidden: true
        },
        {
            new: true,
            runValidators: true
        }
    );
};


// ============================================
// 15. UNHIDE RESERVATION
// ============================================

export const unhideReservation = async (id) => {
    return await Reservation.findByIdAndUpdate(
        id,
        {
            isHidden: false
        },
        {
            new: true,
            runValidators: true
        }
    );
};


// ============================================
// 16. COUNT READY RESERVATIONS BY BOOK ID
// ============================================

export const countReadyReservationsByBookId = async (bookId) => {
    return await Reservation.countDocuments({
        bookId,
        status: "ready_for_collection"
    });
};


// ============================================
// 17. GET OVERDUE READY RESERVATIONS
// ============================================

export const getOverdueReadyReservations = async (
    currentDate = new Date()
) => {
    return await Reservation.find({
        status: "ready_for_collection",
        collectionDeadline: {
            $lte: currentDate
        }
    }).sort({
        collectionDeadline: 1
    });
};
