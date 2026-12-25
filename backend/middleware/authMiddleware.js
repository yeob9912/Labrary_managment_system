import jwt from "jsonwebtoken";
import env from "../config/env.js";
import { getUserById, isTokenBlacklisted } from "../repository/userRepository.js";
import { hashToken } from "../service/Loginservice.js";

const authMiddleware = async (req, res, next) => {
    try {
        // 1. Get authorization header
        const authHeader = req.headers.authorization;

        // 2. Check authorization header
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required."
            });
        }

        // 3. Extract token
        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is missing."
            });
        }

        // 4. Check JWT secret
        if (!env.jwtSecret) {
            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error."
            });
        }

        // 5. Verify token
        const decoded = jwt.verify(token, env.jwtSecret);

        // 6. Check if token was logged out
        const blacklisted = await isTokenBlacklisted(hashToken(token));
        if (blacklisted) {
            return res.status(401).json({
                success: false,
                message: "Token has been invalidated. Please log in again."
            });
        }

        // 7. Verify user still exists, is active, and tokenVersion matches
        const user = await getUserById(decoded.id);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account no longer exists."
            });
        }

        if (user.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is not active."
            });
        }

        if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
            return res.status(401).json({
                success: false,
                message: "Session expired. Please log in again."
            });
        }

        // 8. Attach verified user and token details
        req.user = {
            id: user._id.toString(),
            role: user.role,
            status: user.status,
            tokenVersion: user.tokenVersion ?? 0
        };
        req.token = token;
        req.tokenDecoded = decoded;

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token."
        });
    }
};

export default authMiddleware;
