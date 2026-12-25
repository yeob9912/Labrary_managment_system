import crypto from "crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import env from "../config/env.js";
import AppError from "../utils/appError.js";
import {
    getUserByEmail,
    blacklistToken
} from "../repository/userRepository.js";

export const hashToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex");
};

export const loginUser = async (data) => {
    const { email, password } = data;

    // 1. Find user by email
    const user = await getUserByEmail(email);

    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    // 2. Compare passwords
    const matchPassword = await bcrypt.compare(password, user.password);

    if (!matchPassword) {
        throw new AppError("Invalid email or password", 401);
    }

    // 3. Check account status
    if (user.status !== "active") {
        throw new AppError("Your account is not active", 403);
    }

    if (!env.jwtSecret) {
        throw new AppError("Server authentication configuration error.", 500);
    }

    // 4. Generate JWT
    const token = jwt.sign(
        {
            id: user._id,
            role: user.role,
            tokenVersion: user.tokenVersion ?? 0,
            jti: crypto.randomUUID()
        },
        env.jwtSecret,
        {
            expiresIn: env.jwtExpiresIn
        }
    );

    // 5. Return login result
    return {
        message: "Login successful",
        token,
        user: {
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            studentId: user.studentId,
            department: user.department,
            role: user.role,
            status: user.status
        }
    };
};

export const logoutUser = async (token, decoded) => {
    if (!token) {
        throw new AppError("Authentication token is required.", 401);
    }

    const tokenHash = hashToken(token);
    const expiresAt = decoded?.exp
        ? new Date(decoded.exp * 1000)
        : new Date(Date.now() + 24 * 60 * 60 * 1000);

    await blacklistToken(tokenHash, expiresAt);

    return {
        message: "Logout successful"
    };
};
