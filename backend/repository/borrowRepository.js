
import Borrow from "../model/borrowModel.js";

// 1. Create a borrowing record
export const createBorrow = async (data) => {
    return await Borrow.create(data);
};

// 2. Get all borrowing records
export const getAllBorrows = async () => {
    return await Borrow.find();
};

// 3. Get a borrowing record by ID
export const getBorrowById = async (id) => {
    return await Borrow.findById(id);
};

// 4. Get all borrowing records belonging to a student
export const getBorrowsByStudentId = async (studentId) => {
    return await Borrow.find({ studentId });
};

// 5. Get a student's visible borrowing records
export const getVisibleBorrowsByStudentId = async (studentId) => {
    return await Borrow.find({
        studentId,
        hiddenFromStudent: false
    });
};

// 6. Get borrowing records by status
export const getBorrowsByStatus = async (status) => {
    return await Borrow.find({ status });
};

// 7. Get a student's borrowing records by status
export const getBorrowsByStudentIdAndStatus = async (studentId, status) => {
    return await Borrow.find({
        studentId,
        status: { $in: Array.isArray(status) ? status : [status] }
    });
};

// 8. Find an existing active borrowing request for the same book
export const getActiveBorrowByStudentAndBook = async (studentId, bookId) => {
    return await Borrow.findOne({
        studentId,
        bookId,
        status: {
            $in: ["pending", "approved", "borrowed"]
        }
    });
};

// 9. Count a student's active borrowing records
export const countActiveBorrowsByStudentId = async (studentId) => {
    return await Borrow.countDocuments({
        studentId,
        status: {
            $in: ["approved", "borrowed"]
        }
    });
};

// 10. Find a borrowing record belonging to a particular student
export const getBorrowByIdAndStudentId = async (id, studentId) => {
    return await Borrow.findOne({
        _id: id,
        studentId
    });
};

// 11. Find a pending borrowing request by ID
export const getPendingBorrowById = async (id) => {
    return await Borrow.findOne({
        _id: id,
        status: "pending"
    });
};

// 12. Update a borrowing record
export const updateBorrow = async (id, data) => {
    return await Borrow.findByIdAndUpdate(
        id,
        data,
        { new: true, runValidators: true }
    );
};
