import User from "../model/usermodel.js";
import TokenBlacklist from "../model/tokenBlacklistModel.js";

const SAFE_USER_PROJECTION = "-password -resetPasswordToken -resetPasswordExpires";

export const createUser = async (data) => {
    return await User.create(data);
};

export const getUserByEmail = async (email) => {
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : email;
    return await User.findOne({ email: normalizedEmail });
};

export const getUserByStudentId = async (studentId) => {
    return await User.findOne({ studentId });
};

export const getUserById = async (id) => {
    return await User.findById(id).select(SAFE_USER_PROJECTION);
};

export const getUserByIdWithPassword = async (id) => {
    return await User.findById(id);
};

export const getUserByResetToken = async (tokenHash) => {
    return await User.findOne({
        resetPasswordToken: tokenHash,
        resetPasswordExpires: { $gt: new Date() }
    });
};

export const getAllUser = async (filter = {}) => {
    return await User.find(filter)
        .select(SAFE_USER_PROJECTION)
        .sort({ createdAt: -1 });
};

export const updateUserById = async (id, data) => {
    return await User.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true
    }).select(SAFE_USER_PROJECTION);
};

export const deleteUserById = async (id) => {
    return await User.findByIdAndDelete(id).select(SAFE_USER_PROJECTION);
};

export const blacklistToken = async (tokenHash, expiresAt) => {
    return await TokenBlacklist.findOneAndUpdate(
        { tokenHash },
        { tokenHash, expiresAt },
        { upsert: true, new: true }
    );
};

export const isTokenBlacklisted = async (tokenHash) => {
    const exists = await TokenBlacklist.exists({ tokenHash });
    return Boolean(exists);
};
