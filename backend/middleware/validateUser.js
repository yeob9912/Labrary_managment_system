import mongoose from "mongoose";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STUDENT_ID_PATTERN = /^UGR\/\d{5}\/\d{2}$/;
const MIN_PASSWORD_LENGTH = 8;

export const validateRegistration = (req, res, next) => {
    const data = req.body || {};
    const { fullName, email, studentId, department, password } = data;

    if (!fullName || !email || !studentId || !department || !password) {
        return res.status(400).json({
            success: false,
            message: "All fields are required."
        });
    }

    if (typeof fullName !== "string" || fullName.trim().length < 3 || fullName.trim().length > 50) {
        return res.status(400).json({
            success: false,
            message: "Full name must be between 3 and 50 characters."
        });
    }

    if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
        return res.status(400).json({
            success: false,
            message: "Invalid email format."
        });
    }

    if (typeof studentId !== "string" || !STUDENT_ID_PATTERN.test(studentId.trim())) {
        return res.status(400).json({
            success: false,
            message: "Incorrect student ID format."
        });
    }

    if (typeof department !== "string" || !department.trim()) {
        return res.status(400).json({
            success: false,
            message: "Department is required."
        });
    }

    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters long."
        });
    }

    next();
};

export const validateUserId = (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID."
        });
    }

    next();
};

export const validateUpdateProfile = (req, res, next) => {
    const data = req.body || {};
    const { fullName, department, email } = data;

    if (fullName === undefined && department === undefined && email === undefined) {
        return res.status(400).json({
            success: false,
            message: "At least one profile field (fullName, department, or email) is required."
        });
    }

    if (fullName !== undefined) {
        if (typeof fullName !== "string" || fullName.trim().length < 3 || fullName.trim().length > 50) {
            return res.status(400).json({
                success: false,
                message: "Full name must be between 3 and 50 characters."
            });
        }
    }

    if (department !== undefined) {
        if (typeof department !== "string" || !department.trim()) {
            return res.status(400).json({
                success: false,
                message: "Department cannot be empty."
            });
        }
    }

    if (email !== undefined) {
        if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Invalid email format."
            });
        }
    }

    next();
};

export const validateChangePassword = (req, res, next) => {
    const data = req.body || {};
    const { currentPassword, newPassword } = data;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({
            success: false,
            message: "Current password and new password are required."
        });
    }

    if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
        return res.status(400).json({
            success: false,
            message: "Passwords must be strings."
        });
    }

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({
            success: false,
            message: "New password must be at least 8 characters long."
        });
    }

    next();
};

export const validateForgotPassword = (req, res, next) => {
    const data = req.body || {};
    const { email } = data;

    if (!email || typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
        return res.status(400).json({
            success: false,
            message: "A valid email is required."
        });
    }

    next();
};

export const validateResetPassword = (req, res, next) => {
    const data = req.body || {};
    const token = req.params.token || data.token;
    const { newPassword } = data;

    if (!token || typeof token !== "string") {
        return res.status(400).json({
            success: false,
            message: "Reset token is required."
        });
    }

    if (!newPassword || typeof newPassword !== "string" || newPassword.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({
            success: false,
            message: "New password must be at least 8 characters long."
        });
    }

    next();
};

export const validateUpdateRole = (req, res, next) => {
    const data = req.body || {};
    const { role } = data;
    const allowedRoles = ["student", "admin"];

    if (!role || !allowedRoles.includes(role)) {
        return res.status(400).json({
            success: false,
            message: "Invalid role. Allowed roles are 'student' and 'admin'."
        });
    }

    next();
};
