
import {
    createRenewalController,
    getRenewalByIdController,
    getAllRenewalsController,
    getRenewalsByStudentController,
    getRenewalsByBorrowController,
    getRenewalsByStatusController,
    getRenewalHistoryController,
    countApprovedRenewalsController,
    checkPendingRenewalController,
    updateRenewalController,
    approveRenewalController,
    rejectRenewalController,
    cancelRenewalController,
    deleteRenewalController,
    getActiveRenewalsController
} from "../controller/renewal.controller.js";

import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/authorizeRoles.js";

import { Router } from "express";

const router = Router();

// 1. Create renewal request (Student)
router.post(
    "/",
    authMiddleware,
    authorizeRoles("student"),
    createRenewalController
);

// 2. Get renewal by ID (Admin)
router.get(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    getRenewalByIdController
);

// 3. Get all renewals (Admin)
router.get(
    "/",
    authMiddleware,
    authorizeRoles("admin"),
    getAllRenewalsController
);

// 4. Get renewals by student ID (Student)
router.get(
    "/student",
    authMiddleware,
    authorizeRoles("student"),
    getRenewalsByStudentController
);

// 5. Get renewals by borrow ID (Admin)
router.get(
    "/borrow/:borrowId",
    authMiddleware,
    authorizeRoles("admin"),
    getRenewalsByBorrowController
);

// 6. Get renewals by status (Admin)
router.get(
    "/status",
    authMiddleware,
    authorizeRoles("admin"),
    getRenewalsByStatusController
);

// 7. Get renewal history (Student)
router.get(
    "/history",
    authMiddleware,
    authorizeRoles("student"),
    getRenewalHistoryController
);

// 8. Count approved renewals (Student)
router.get(
    "/count-approved",
    authMiddleware,
    authorizeRoles("student"),
    countApprovedRenewalsController
);

// 9. Check pending renewal (Student)
router.get(
    "/check-pending/:borrowId",
    authMiddleware,
    authorizeRoles("student"),
    checkPendingRenewalController
);

// 10. Update renewal (Admin)
router.put(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    updateRenewalController
);

// 11. Approve renewal (Admin)
router.patch(
    "/:id/approve",
    authMiddleware,
    authorizeRoles("admin"),
    approveRenewalController
);

// 12. Reject renewal (Admin)
router.patch(
    "/:id/reject",
    authMiddleware,
    authorizeRoles("admin"),
    rejectRenewalController
);

// 13. Cancel renewal (Student)
router.patch(
    "/:id/cancel",
    authMiddleware,
    authorizeRoles("student"),
    cancelRenewalController
);

// 14. Delete renewal (Admin)
router.delete(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    deleteRenewalController
);

// 15. Get active renewals (Admin)
router.get(
    "/active",
    authMiddleware,
    authorizeRoles("admin"),
    getActiveRenewalsController
);

export default router;
