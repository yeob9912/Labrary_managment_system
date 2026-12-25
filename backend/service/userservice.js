import crypto from "crypto";
import bcrypt from "bcrypt";

import env from "../config/env.js";
import AppError from "../utils/appError.js";
import {
    createUser,
    getUserByStudentId,
    getUserByEmail,
    getUserById,
    getUserByIdWithPassword,
    getUserByResetToken,
    getAllUser,
    updateUserById,
    deleteUserById
} from "../repository/userRepository.js";
import { getBorrowsByStudentIdAndStatus } from "../repository/borrowRepository.js";

const sanitizeUser = (user) => {
    const plain = typeof user.toObject === "function" ? user.toObject() : { ...user };
    delete plain.password;
    delete plain.resetPasswordToken;
    delete plain.resetPasswordExpires;
    return plain;
};

const findUserOrThrow = async (id) => {
    const user = await getUserById(id);
    if (!user) {
        throw new AppError("User not found.", 404);
    }
    return user;
};

// 1. Register User
export const registerUser = async (data) => {
    const { fullName, email, studentId, password, department } = data;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await getUserByEmail(normalizedEmail);
    if (existingUser) {
        throw new AppError(`${normalizedEmail} already exists`, 409);
    }

    const existingStudentId = await getUserByStudentId(studentId.trim());
    if (existingStudentId) {
        throw new AppError(`${studentId} already exists`, 409);
    }

    const hashedPassword = await bcrypt.hash(password, env.bcryptSaltRounds);

    const newUser = await createUser({
        fullName: fullName.trim(),
        email: normalizedEmail,
        studentId: studentId.trim(),
        department: department.trim(),
        password: hashedPassword,
        role: "student",
        status: "pending"
    });

    return sanitizeUser(newUser);
};

// 4. View User Details
export const getUserByIdService = async (id) => {
    return await findUserOrThrow(id);
};

// 5. View All Users
export const getAllUsersService = async (filters = {}) => {
    const allowedRoles = ["student", "admin"];
    const allowedStatuses = ["pending", "active", "rejected", "blocked"];
    const query = {};

    if (filters.role !== undefined) {
        if (!allowedRoles.includes(filters.role)) {
            throw new AppError("Invalid role filter.", 400);
        }
        query.role = filters.role;
    }

    if (filters.status !== undefined) {
        if (!allowedStatuses.includes(filters.status)) {
            throw new AppError("Invalid status filter.", 400);
        }
        query.status = filters.status;
    }

    return await getAllUser(query);
};

// 6. View User Profile
export const getUserProfileService = async (userId) => {
    return await findUserOrThrow(userId);
};

// 7. Update User Profile
export const updateUserProfileService = async (userId, data) => {
    await findUserOrThrow(userId);

    const updates = {};

    if (data.fullName !== undefined) {
        updates.fullName = data.fullName.trim();
    }
    if (data.department !== undefined) {
        updates.department = data.department.trim();
    }
    if (data.email !== undefined) {
        const normalizedEmail = data.email.trim().toLowerCase();
        const existingEmailUser = await getUserByEmail(normalizedEmail);
        if (existingEmailUser && existingEmailUser._id.toString() !== userId.toString()) {
            throw new AppError(`${normalizedEmail} already exists`, 409);
        }
        updates.email = normalizedEmail;
    }

    if (Object.keys(updates).length === 0) {
        throw new AppError("No valid profile fields provided for update.", 400);
    }

    return await updateUserById(userId, updates);
};

// 8. Change Password
export const changePasswordService = async (userId, currentPassword, newPassword) => {
    const user = await getUserByIdWithPassword(userId);
    if (!user) {
        throw new AppError("User not found.", 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
        throw new AppError("Current password is incorrect.", 401);
    }

    if (currentPassword === newPassword) {
        throw new AppError("New password must be different from the current password.", 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, env.bcryptSaltRounds);

    await updateUserById(userId, {
        $set: { password: hashedPassword },
        $inc: { tokenVersion: 1 }
    });
};

// 9a. Request Password Reset
export const requestPasswordResetService = async (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await getUserByEmail(normalizedEmail);

    if (!user) {
        return {
            message: "If an account with that email exists, a password reset token has been generated."
        };
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + env.resetPasswordExpiresMinutes * 60 * 1000);

    await updateUserById(user._id, {
        resetPasswordToken: tokenHash,
        resetPasswordExpires: expiresAt
    });

    const result = {
        message: "If an account with that email exists, a password reset token has been generated."
    };

    if (!env.isProduction) {
        result.resetToken = rawToken;
        result.expiresAt = expiresAt;
    }

    return result;
};

// 9b. Reset Password
export const resetPasswordService = async (token, newPassword) => {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const user = await getUserByResetToken(tokenHash);

    if (!user) {
        throw new AppError("Invalid or expired password reset token.", 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, env.bcryptSaltRounds);

    await updateUserById(user._id, {
        $set: {
            password: hashedPassword,
            resetPasswordToken: null,
            resetPasswordExpires: null
        },
        $inc: { tokenVersion: 1 }
    });
};

// 10. Approve User Registration
export const approveUserRegistrationService = async (userId) => {
    const user = await findUserOrThrow(userId);

    if (user.status !== "pending") {
        throw new AppError("Only pending user registrations can be approved.", 400);
    }

    return await updateUserById(userId, { status: "active" });
};

// 11. Reject User Registration
export const rejectUserRegistrationService = async (userId) => {
    const user = await findUserOrThrow(userId);

    if (user.status !== "pending") {
        throw new AppError("Only pending user registrations can be rejected.", 400);
    }

    return await updateUserById(userId, { status: "rejected" });
};

// 12. Block User Account
export const blockUserAccountService = async (userId, adminId) => {
    if (userId.toString() === adminId.toString()) {
        throw new AppError("You cannot block your own account.", 400);
    }

    const user = await findUserOrThrow(userId);

    if (user.status === "blocked") {
        throw new AppError("User account is already blocked.", 400);
    }

    if (user.status !== "active") {
        throw new AppError("Only active user accounts can be blocked.", 400);
    }

    return await updateUserById(userId, {
        $set: { status: "blocked" },
        $inc: { tokenVersion: 1 }
    });
};

// 13. Unblock User Account
export const unblockUserAccountService = async (userId) => {
    const user = await findUserOrThrow(userId);

    if (user.status !== "blocked") {
        throw new AppError("User account is not blocked.", 400);
    }

    return await updateUserById(userId, { status: "active" });
};

// 14. Update User Role
export const updateUserRoleService = async (userId, role, adminId) => {
    if (userId.toString() === adminId.toString()) {
        throw new AppError("You cannot change your own role.", 400);
    }

    const user = await findUserOrThrow(userId);

    if (user.role === role) {
        throw new AppError(`User already has the role '${role}'.`, 400);
    }

    return await updateUserById(userId, {
        $set: { role },
        $inc: { tokenVersion: 1 }
    });
};

// 15. Delete User Account
export const deleteUserAccountService = async (userId, adminId) => {
    if (userId.toString() === adminId.toString()) {
        throw new AppError("You cannot delete your own account.", 400);
    }

    await findUserOrThrow(userId);

    const activeBorrows = await getBorrowsByStudentIdAndStatus(userId, "borrowed");
    if (activeBorrows.length > 0) {
        throw new AppError("Cannot delete user with active borrowed books.", 409);
    }

    return await deleteUserById(userId);
};
