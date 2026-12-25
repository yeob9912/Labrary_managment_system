
import { Router } from "express";

// Controllers
import {
    createBorrowController,
    getBorrowByIdController,
    getBorrowsByStudentIdController,
    getAllBorrowsController,
    updateBorrowController,
    approveBorrowController,
    rejectBorrowController,
    cancelBorrowController,
    confirmBorrowIssuanceController,
    returnBookController,
    calculateFineController,
    hideBorrowRecordController,
    getBorrowingHistoryController,
    getBorrowsByStatusController,
    getActiveBorrowsByStudentController,
    getVisibleBorrowsByStudentController
} from "../controller/borrowController.js";

// Middlewares
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/authorizeRoles.js";

import {
    validateCreateBorrow,
    validateBorrowId,
    validateBorrowStatus
} from "../middleware/borrowValidationMiddleware.js";

const router = Router();

// 1. Create borrowing request
router.post(
    "/",
    authMiddleware,
    authorizeRoles("student"),
    validateCreateBorrow,
    createBorrowController
);

// 2. Get all borrowing records (Admin)
router.get(
    "/",
    authMiddleware,
    authorizeRoles("admin"),
    getAllBorrowsController
);

// 3. Get borrowing history (Student)
router.get(
    "/my/history",
    authMiddleware,
    authorizeRoles("student"),
    getBorrowingHistoryController
);

// 4. Get active borrowing records (Student)
router.get(
    "/my/active",
    authMiddleware,
    authorizeRoles("student"),
    getActiveBorrowsByStudentController
);

// 5. Get visible borrowing records (Student)
router.get(
    "/my/visible",
    authMiddleware,
    authorizeRoles("student"),
    getVisibleBorrowsByStudentController
);

// 6. Get borrowing records by student ID
router.get(
    "/student/:id",
    authMiddleware,
    validateBorrowId,
    getBorrowsByStudentIdController
);

// 7. Get borrowing records by status (Admin)
router.get(
    "/status/:status",
    authMiddleware,
    authorizeRoles("admin"),
    validateBorrowStatus,
    getBorrowsByStatusController
);

// 8. Get borrowing record by ID
router.get(
    "/:id",
    authMiddleware,
    validateBorrowId,
    getBorrowByIdController
);

// 9. Update borrowing record
router.patch(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    validateBorrowId,
    updateBorrowController
);

// 10. Approve borrowing request
router.patch(
    "/:id/approve",
    authMiddleware,
    authorizeRoles("admin"),
    validateBorrowId,
    approveBorrowController
);

// 11. Reject borrowing request
router.patch(
    "/:id/reject",
    authMiddleware,
    authorizeRoles("admin"),
    validateBorrowId,
    rejectBorrowController
);

// 12. Cancel borrowing request
router.patch(
    "/:id/cancel",
    authMiddleware,
    authorizeRoles("student"),
    validateBorrowId,
    cancelBorrowController
);

// 13. Confirm book issuance
router.patch(
    "/:id/issue",
    authMiddleware,
    authorizeRoles("admin"),
    validateBorrowId,
    confirmBorrowIssuanceController
);

// 14. Return borrowed book
router.patch(
    "/:id/return",
    authMiddleware,
    authorizeRoles("admin"),
    validateBorrowId,
    returnBookController
);

// 15. Calculate borrowing fine
router.get(
    "/:id/fine",
    authMiddleware,
    validateBorrowId,
    calculateFineController
);

// 16. Hide borrowing record (Student)
router.patch(
    "/:id/hide",
    authMiddleware,
    authorizeRoles("student"),
    validateBorrowId,
    hideBorrowRecordController
);

export default router;
