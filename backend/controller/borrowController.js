
import {
    createBorrowService,
    getBorrowByIdService,
    getBorrowsByStudentIdService,
    getAllBorrowsService,
    updateBorrowService,
    approveBorrowService,
    rejectBorrowService,
    cancelBorrowService,
    confirmBorrowIssuanceService,
    returnBookService,
    calculateFineService,
    hideBorrowRecordService,
    getBorrowingHistoryService,
    getBorrowsByStatusService,
    getActiveBorrowsByStudentService,
    getVisibleBorrowsByStudentService
} from "../service/borrowService.js";


// 1. Create a borrowing request
export const createBorrowController = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { bookId } = req.body;

        const newBorrow = await createBorrowService({
            studentId,
            bookId
        });

        return res.status(201).json({
            success: true,
            message: "Borrowing request created successfully.",
            data: newBorrow
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// 2. Get a borrowing record by ID
export const getBorrowByIdController = async (req, res) => {
    try {
        const borrowId = req.params.id;

        const borrow = await getBorrowByIdService(borrowId);

        return res.status(200).json({
            success: true,
            message: "Borrowing record retrieved successfully.",
            data: borrow
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};


// 3. Get borrowing records by student ID
export const getBorrowsByStudentIdController = async (req, res) => {
    try {
        const studentId = req.params.id;

        const borrows = await getBorrowsByStudentIdService(studentId);

        return res.status(200).json({
            success: true,
            message: "Borrowing records retrieved successfully.",
            data: borrows
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 4. Get all borrowing records
export const getAllBorrowsController = async (req, res) => {
    try {
        const borrows = await getAllBorrowsService();

        return res.status(200).json({
            success: true,
            message: "All borrowing records retrieved successfully.",
            data: borrows
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 5. Update a borrowing record
export const updateBorrowController = async (req, res) => {
    try {
        const borrowId = req.params.id;
        const data = req.body;

        const updatedBorrow = await updateBorrowService(borrowId, data);

        return res.status(200).json({
            success: true,
            message: "Borrowing record updated successfully.",
            data: updatedBorrow
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 6. Approve a borrowing request
export const approveBorrowController = async (req, res) => {
    try {
        const borrowId = req.params.id;

        const approvedBorrow = await approveBorrowService(borrowId);

        return res.status(200).json({
            success: true,
            message: "Borrowing request approved successfully.",
            data: approvedBorrow
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 7. Reject a borrowing request
export const rejectBorrowController = async (req, res) => {
    try {
        const borrowId = req.params.id;

        const rejectedBorrow = await rejectBorrowService(borrowId);

        return res.status(200).json({
            success: true,
            message: "Borrowing request rejected successfully.",
            data: rejectedBorrow
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 8. Cancel a borrowing request
export const cancelBorrowController = async (req, res) => {
    try {
        const borrowId = req.params.id;
        const studentId = req.user.id;

        const cancelledBorrow = await cancelBorrowService(
            borrowId,
            studentId
        );

        return res.status(200).json({
            success: true,
            message: "Borrowing request cancelled successfully.",
            data: cancelledBorrow
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 9. Confirm book issuance
export const confirmBorrowIssuanceController = async (req, res) => {
    try {
        const borrowId = req.params.id;

        const issuedBorrow = await confirmBorrowIssuanceService(borrowId);

        return res.status(200).json({
            success: true,
            message: "Book issuance confirmed successfully.",
            data: issuedBorrow
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 10. Return a borrowed book
export const returnBookController = async (req, res) => {
    try {
        const borrowId = req.params.id;

        const returnedBorrow = await returnBookService(borrowId);

        return res.status(200).json({
            success: true,
            message: "Book returned successfully.",
            data: returnedBorrow
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 11. Calculate overdue fine
export const calculateFineController = async (req, res) => {
    try {
        const borrowId = req.params.id;

        const fineCalculated = await calculateFineService(borrowId);

        return res.status(200).json({
            success: true,
            message: "Fine calculated successfully.",
            data: {
                fine: fineCalculated,
                currency: "ETB"
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 12. Hide a borrowing record
export const hideBorrowRecordController = async (req, res) => {
    try {
        const borrowId = req.params.id;
        const studentId = req.user.id;

        const hiddenBorrow = await hideBorrowRecordService(
            borrowId,
            studentId
        );

        return res.status(200).json({
            success: true,
            message: "Borrowing record hidden successfully.",
            data: hiddenBorrow
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 13. Get borrowing history
export const getBorrowingHistoryController = async (req, res) => {
    try {
        const studentId = req.user.id;

        const borrowingHistory = await getBorrowingHistoryService(studentId);

        return res.status(200).json({
            success: true,
            message: "Borrowing history retrieved successfully.",
            data: borrowingHistory
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 14. Get borrowing records by status
export const getBorrowsByStatusController = async (req, res) => {
    try {
        const status = req.params.status;

        const borrows = await getBorrowsByStatusService(status);

        return res.status(200).json({
            success: true,
            message: "Borrowing records retrieved successfully.",
            data: borrows
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 15. Get active borrowing records by student
export const getActiveBorrowsByStudentController = async (req, res) => {
    try {
        const studentId = req.user.id;

        const activeBorrows = await getActiveBorrowsByStudentService(studentId);

        return res.status(200).json({
            success: true,
            message: "Active borrowing records retrieved successfully.",
            data: activeBorrows
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 16. Get visible borrowing records by student
export const getVisibleBorrowsByStudentController = async (req, res) => {
    try {
        const studentId = req.user.id;

        const visibleBorrows = await getVisibleBorrowsByStudentService(studentId);

        return res.status(200).json({
            success: true,
            message: "Visible borrowing records retrieved successfully.",
            data: visibleBorrows
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
