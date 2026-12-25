
import { Router } from "express";

import {
    createFineRuleController,
    updateFineRuleController,
    getAllFinesController,
    getFineByIdController,
    getStudentFinesController,
    blockStudentController,
    unblockStudentController,
    waiveFineController,
    cancelFineController,
    getFineReportsController
} from "../controller/fine.controller.js";

import { authMiddleware } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

const router = Router();

// 1. Fine Rules — Admin
router.post(
    "/rules",
    authMiddleware,
    authorizeRoles("admin"),
    createFineRuleController
);

router.put(
    "/rules",
    authMiddleware,
    authorizeRoles("admin"),
    updateFineRuleController
);

// 2. View Fines
router.get(
    "/my-fines",
    authMiddleware,
    authorizeRoles("student"),
    getStudentFinesController
);

router.get(
    "/all-fines",
    authMiddleware,
    authorizeRoles("admin"),
    getAllFinesController
);

router.get(
    "/reports",
    authMiddleware,
    authorizeRoles("admin"),
    getFineReportsController
);

router.get(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    getFineByIdController
);

// 3. Block and Unblock Student — Admin
router.patch(
    "/students/:studentId/block",
    authMiddleware,
    authorizeRoles("admin"),
    blockStudentController
);

router.patch(
    "/students/:studentId/unblock",
    authMiddleware,
    authorizeRoles("admin"),
    unblockStudentController
);

// 4. Waive and Cancel Fine — Admin
router.patch(
    "/:id/waive",
    authMiddleware,
    authorizeRoles("admin"),
    waiveFineController
);

router.patch(
    "/:id/cancel",
    authMiddleware,
    authorizeRoles("admin"),
    cancelFineController
);

export default router;
