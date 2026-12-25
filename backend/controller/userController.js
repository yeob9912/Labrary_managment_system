import {
    registerUser,
    getUserByIdService,
    getAllUsersService,
    getUserProfileService,
    updateUserProfileService,
    changePasswordService,
    requestPasswordResetService,
    resetPasswordService,
    approveUserRegistrationService,
    rejectUserRegistrationService,
    blockUserAccountService,
    unblockUserAccountService,
    updateUserRoleService,
    deleteUserAccountService
} from "../service/userservice.js";
import { loginUser, logoutUser } from "../service/Loginservice.js";

const sendErrorResponse = (res, error, fallbackStatus = 500) => {
    const statusCode = error.statusCode || fallbackStatus;
    return res.status(statusCode).json({
        success: false,
        message: error.message || "Internal server error"
    });
};

// 1. Register User
export const registerUserController = async (req, res) => {
    try {
        const newStudent = await registerUser(req.body);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: newStudent
        });
    } catch (error) {
        return sendErrorResponse(res, error, 400);
    }
};

// 2. Login User
export const loginUserController = async (req, res) => {
    try {
        const loginResult = await loginUser(req.body);

        return res.status(200).json({
            success: true,
            ...loginResult
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 3. Logout User
export const logoutUserController = async (req, res) => {
    try {
        const result = await logoutUser(req.token, req.tokenDecoded);

        return res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 4. View User Details
export const getUserByIdController = async (req, res) => {
    try {
        if (req.user.role !== "admin" && req.user.id !== req.params.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to access this resource"
            });
        }

        const user = await getUserByIdService(req.params.id);

        return res.status(200).json({
            success: true,
            message: "User details retrieved successfully.",
            data: user
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 5. View All Users
export const getAllUsersController = async (req, res) => {
    try {
        const { role, status } = req.query;
        const users = await getAllUsersService({ role, status });

        return res.status(200).json({
            success: true,
            message: "Users retrieved successfully.",
            data: users
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 6. View User Profile
export const getUserProfileController = async (req, res) => {
    try {
        const user = await getUserProfileService(req.user.id);

        return res.status(200).json({
            success: true,
            message: "User profile retrieved successfully.",
            data: user
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 7. Update User Profile
export const updateUserProfileController = async (req, res) => {
    try {
        const updatedUser = await updateUserProfileService(req.user.id, req.body);

        return res.status(200).json({
            success: true,
            message: "User profile updated successfully.",
            data: updatedUser
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 8. Change Password
export const changePasswordController = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        await changePasswordService(req.user.id, currentPassword, newPassword);

        return res.status(200).json({
            success: true,
            message: "Password changed successfully. Please log in again."
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 9a. Request Password Reset
export const forgotPasswordController = async (req, res) => {
    try {
        const result = await requestPasswordResetService(req.body.email);

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 9b. Reset Password
export const resetPasswordController = async (req, res) => {
    try {
        const token = req.params.token || req.body.token;
        const { newPassword } = req.body;

        await resetPasswordService(token, newPassword);

        return res.status(200).json({
            success: true,
            message: "Password reset successfully."
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 10. Approve User Registration
export const approveUserRegistrationController = async (req, res) => {
    try {
        const user = await approveUserRegistrationService(req.params.id);

        return res.status(200).json({
            success: true,
            message: "User registration approved successfully.",
            data: user
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 11. Reject User Registration
export const rejectUserRegistrationController = async (req, res) => {
    try {
        const user = await rejectUserRegistrationService(req.params.id);

        return res.status(200).json({
            success: true,
            message: "User registration rejected successfully.",
            data: user
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 12. Block User Account
export const blockUserAccountController = async (req, res) => {
    try {
        const user = await blockUserAccountService(req.params.id, req.user.id);

        return res.status(200).json({
            success: true,
            message: "User account blocked successfully.",
            data: user
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 13. Unblock User Account
export const unblockUserAccountController = async (req, res) => {
    try {
        const user = await unblockUserAccountService(req.params.id);

        return res.status(200).json({
            success: true,
            message: "User account unblocked successfully.",
            data: user
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 14. Update User Role
export const updateUserRoleController = async (req, res) => {
    try {
        const user = await updateUserRoleService(req.params.id, req.body.role, req.user.id);

        return res.status(200).json({
            success: true,
            message: "User role updated successfully.",
            data: user
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};

// 15. Delete User Account
export const deleteUserAccountController = async (req, res) => {
    try {
        const deletedUser = await deleteUserAccountService(req.params.id, req.user.id);

        return res.status(200).json({
            success: true,
            message: "User account deleted successfully.",
            data: deletedUser
        });
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    }
};
