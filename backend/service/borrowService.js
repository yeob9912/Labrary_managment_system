
import {
    createBorrow,
    getAllBorrows,
    getBorrowById,
    getBorrowsByStudentId,
    updateBorrow,
    getVisibleBorrowsByStudentId,
    getBorrowsByStatus,
    getBorrowsByStudentIdAndStatus,
    getActiveBorrowByStudentAndBook,
    countActiveBorrowsByStudentId,
    getBorrowByIdAndStudentId,
    getPendingBorrowById
} from "../repository/borrowRepository.js";

import { getUserById } from "../repository/userRepository.js";

import {
    getBookById,
    updateBook
} from "../repository/bookRepostory.js";


// 1. Create a borrowing record
export const createBorrowService = async (data) => {

    const { studentId, bookId } = data;

    // Check student existence
    const existingStudent = await getUserById(studentId);

    if (!existingStudent) {
        throw new Error("The student does not exist.");
    }

    // Check book existence
    const existingBook = await getBookById(bookId);

    if (!existingBook) {
        throw new Error("The book does not exist.");
    }

    // Check whether the student already requested the same book
    const existingBorrow = await getActiveBorrowByStudentAndBook(
        studentId,
        bookId
    );

    if (existingBorrow) {
        throw new Error("You already have an active request for this book.");
    }

    // Check student's active borrowing limit
    const activeBorrowCount = await countActiveBorrowsByStudentId(studentId);

    const MAX_BORROW_LIMIT = 3;

    if (activeBorrowCount >= MAX_BORROW_LIMIT) {
        throw new Error("You have reached your maximum borrowing limit.");
    }

    // Create borrowing record
    const newBorrow = await createBorrow(data);

    return newBorrow;
};


// 2. Get a borrowing record by ID
export const getBorrowByIdService = async (id) => {

    const existingBorrow = await getBorrowById(id);

    if (!existingBorrow) {
        throw new Error("The borrowing record does not exist.");
    }

    return existingBorrow;
};


// 3. Get all borrowing records belonging to a student
export const getBorrowsByStudentIdService = async (studentId) => {

    return await getBorrowsByStudentId(studentId);
};


// 4. Get all borrowing records
export const getAllBorrowsService = async () => {

    return await getAllBorrows();
};


// 5. Update a borrowing record
export const updateBorrowService = async (id, data) => {

    const existingBorrow = await getBorrowById(id);

    if (!existingBorrow) {
        throw new Error("The borrowing record does not exist.");
    }

    const updatedBorrow = await updateBorrow(id, data);

    return updatedBorrow;
};


// 6. Approve borrowing request
export const approveBorrowService = async (id) => {

    const existingRequest = await getPendingBorrowById(id);

    if (!existingRequest) {
        throw new Error("Pending request does not exist.");
    }

    const data = {
        status: "approved"
    };

    return await updateBorrow(id, data);
};


// 7. Reject borrowing request
export const rejectBorrowService = async (id) => {

    const existingRequest = await getPendingBorrowById(id);

    if (!existingRequest) {
        throw new Error("Pending request does not exist.");
    }

    const data = {
        status: "rejected"
    };

    return await updateBorrow(id, data);
};


// 8. Cancel borrowing request
export const cancelBorrowService = async (id, studentId) => {

    const existingBorrowRecord = await getBorrowByIdAndStudentId(
        id,
        studentId
    );

    if (!existingBorrowRecord || existingBorrowRecord.status !== "pending") {
        throw new Error("The record does not exist or cannot be cancelled.");
    }

    const data = {
        status: "cancelled"
    };

    return await updateBorrow(id, data);
};


// 9. Confirm book issuance
export const confirmBorrowIssuanceService = async (id) => {

    // Find borrowing record
    const borrowingBook = await getBorrowById(id);

    if (!borrowingBook) {
        throw new Error("The borrowing record does not exist.");
    }

    // Check approval status
    if (borrowingBook.status !== "approved") {
        throw new Error("The borrowing request is not approved.");
    }

    // Find associated book
    const existingBook = await getBookById(borrowingBook.bookId);

    if (!existingBook) {
        throw new Error("The book does not exist.");
    }

    // Check availability
    if (existingBook.availableCopies <= 0) {
        throw new Error("No available copies of this book.");
    }

    // Set borrowing dates
    const borrowDate = new Date();

    const dueDate = new Date(borrowDate);

    dueDate.setDate(dueDate.getDate() + 14);

    // Update borrowing record
    const data = {
        status: "borrowed",
        borrowDate,
        dueDate
    };

    const confirmedBorrow = await updateBorrow(id, data);

    // Decrease available copies
    const updatedBook = {
        availableCopies: existingBook.availableCopies - 1
    };

    await updateBook(existingBook._id, updatedBook);

    return confirmedBorrow;
};


// 10. Return a borrowed book
export const returnBookService = async (id) => {

    const existingBorrowBook = await getBorrowById(id);

    if (!existingBorrowBook || existingBorrowBook.status !== "borrowed") {
        throw new Error("The borrowing record does not exist or is not borrowed.");
    }

    const existingBook = await getBookById(existingBorrowBook.bookId);

    if (!existingBook) {
        throw new Error("The book does not exist.");
    }

    const data = {
        status: "returned",
        returnDate: new Date()
    };

    const updatedBorrowingRecord = await updateBorrow(id, data);

    const updatedBook = {
        availableCopies: existingBook.availableCopies + 1
    };

    await updateBook(existingBook._id, updatedBook);

    return updatedBorrowingRecord;
};


// 11. Calculate overdue fine
export const calculateFineService = async (id) => {

    const existingBorrow = await getBorrowById(id);

    if (!existingBorrow) {
        throw new Error("The borrowing record does not exist.");
    }

    if (existingBorrow.status !== "returned") {
        throw new Error("The book has not been returned yet.");
    }

    const returnDate = existingBorrow.returnDate;
    const dueDate = existingBorrow.dueDate;

    if (returnDate <= dueDate) {
        return 0;
    }

    const difference = returnDate - dueDate;

    const overdueDays = Math.ceil(
        difference / (1000 * 60 * 60 * 24)
    );

    const fine = overdueDays * 5;

    return fine;
};


// 12. Hide borrowing record from student
export const hideBorrowRecordService = async (id, studentId) => {

    const existingBorrow = await getBorrowByIdAndStudentId(id, studentId);

    if (!existingBorrow) {
        throw new Error("The borrowing record does not exist.");
    }

    const data = {
        hiddenFromStudent: true
    };

    return await updateBorrow(id, data);
};


// 13. Get borrowing history
export const getBorrowingHistoryService = async (studentId) => {

    return await getBorrowsByStudentId(studentId);
};


// 14. Get borrowing records by status
export const getBorrowsByStatusService = async (status) => {

    return await getBorrowsByStatus(status);
};


// 15. Get active borrowing records belonging to a student
export const getActiveBorrowsByStudentService = async (studentId) => {

    const activeStatuses = ["approved", "borrowed"];

    return await getBorrowsByStudentIdAndStatus(
        studentId,
        activeStatuses
    );
};


// 16. Get visible borrowing records belonging to a student
export const getVisibleBorrowsByStudentService = async (studentId) => {

    return await getVisibleBorrowsByStudentId(studentId);
};
