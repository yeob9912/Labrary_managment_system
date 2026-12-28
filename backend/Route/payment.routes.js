import { Router } from "express";

import {
    createPaymentMethodController,
    getPaymentMethodsController,
    updatePaymentMethodController,
    createPaymentSubmissionController,
    getPaymentSubmissionsController,
    getPaymentSubmissionByIdController,
    reviewPaymentSubmissionController,
    getPaymentRecordsController,
    getPaymentReportsController
} from "../controller/payment.controller.js";

import  authMiddleware from "../middleware/authMiddleware.js";
import  authorizeRoles from "../middleware/authorizeRoles.js";

const router = Router();

// 1. Payment Methods

// Admin: Create payment method
router.post(
    "/methods",
    authMiddleware,
    authorizeRoles("admin"),
    createPaymentMethodController
);

// Admin and Student: Get payment methods
router.get(
    "/methods",
    authMiddleware,
    authorizeRoles("admin", "student"),
    getPaymentMethodsController
);

// Admin: Update payment method
router.patch(
    "/methods/:id",
    authMiddleware,
    authorizeRoles("admin"),
    updatePaymentMethodController
);


// 2. Payment Submissions

// Student: Submit payment proof
router.post(
    "/submissions",
    authMiddleware,
    authorizeRoles("student"),
    createPaymentSubmissionController
);

// Admin and Student: Get submissions
router.get(
    "/submissions",
    authMiddleware,
    authorizeRoles("admin", "student"),
    getPaymentSubmissionsController
);

// Admin and Student: Get submission by ID
router.get(
    "/submissions/:id",
    authMiddleware,
    authorizeRoles("admin", "student"),
    getPaymentSubmissionByIdController
);

// Admin: Approve or reject submission
router.patch(
    "/submissions/:id/review",
    authMiddleware,
    authorizeRoles("admin"),
    reviewPaymentSubmissionController
);


// 3. Payment Records and Reports

// Admin and Student: Get payment records
router.get(
    "/records",
    authMiddleware,
    authorizeRoles("admin", "student"),
    getPaymentRecordsController
);

// Admin: Get payment reports
router.get(
    "/reports",
    authMiddleware,
    authorizeRoles("admin"),
    getPaymentReportsController
);

export default router;