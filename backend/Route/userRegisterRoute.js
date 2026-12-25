import { Router } from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/authorizeRoles.js";
import { validateLoginUser } from "../middleware/loginValidateMiddleware.js";
import {
    validateRegistration,
    validateUserId,
    validateUpdateProfile,
    validateChangePassword,
    validateForgotPassword,
    validateResetPassword,
    validateUpdateRole
} from "../middleware/validateUser.js";

import {
    registerUserController,
    loginUserController,
    logoutUserController,
    getUserByIdController,
    getAllUsersController,
    getUserProfileController,
    updateUserProfileController,
    changePasswordController,
    forgotPasswordController,
    resetPasswordController,
    approveUserRegistrationController,
    rejectUserRegistrationController,
    blockUserAccountController,
    unblockUserAccountController,
    updateUserRoleController,
    deleteUserAccountController
} from "../controller/userController.js";

const router = Router();

// Public authentication routes
router.post("/register", validateRegistration, registerUserController);
router.post("/login", validateLoginUser, loginUserController);
router.post("/forgot-password", validateForgotPassword, forgotPasswordController);
router.post("/reset-password", validateResetPassword, resetPasswordController);
router.post("/reset-password/:token", validateResetPassword, resetPasswordController);

// Authenticated user self-service routes
router.post("/logout", authMiddleware, logoutUserController);
router.get("/profile", authMiddleware, getUserProfileController);
router.patch("/profile", authMiddleware, validateUpdateProfile, updateUserProfileController);
router.patch("/change-password", authMiddleware, validateChangePassword, changePasswordController);

// Admin user management routes
router.get("/", authMiddleware, authorizeRoles("admin"), getAllUsersController);
router.get("/:id", authMiddleware, validateUserId, getUserByIdController);
router.patch("/:id/approve", authMiddleware, authorizeRoles("admin"), validateUserId, approveUserRegistrationController);
router.patch("/:id/reject", authMiddleware, authorizeRoles("admin"), validateUserId, rejectUserRegistrationController);
router.patch("/:id/block", authMiddleware, authorizeRoles("admin"), validateUserId, blockUserAccountController);
router.patch("/:id/unblock", authMiddleware, authorizeRoles("admin"), validateUserId, unblockUserAccountController);
router.patch("/:id/role", authMiddleware, authorizeRoles("admin"), validateUserId, validateUpdateRole, updateUserRoleController);
router.delete("/:id", authMiddleware, authorizeRoles("admin"), validateUserId, deleteUserAccountController);

export default router;
