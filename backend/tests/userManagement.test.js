import { describe, it, before, after, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import app from "../app.js";
import env from "../config/env.js";
import { connectDB } from "../config/db.js";
import User from "../model/usermodel.js";
import TokenBlacklist from "../model/tokenBlacklistModel.js";
import Borrow from "../model/borrowModel.js";

const makeChainableQuery = (result) => {
    const query = {
        select() {
            return query;
        },
        sort() {
            return query;
        },
        then(resolve, reject) {
            return Promise.resolve(result).then(resolve, reject);
        }
    };
    return query;
};

describe("Config & DB Setup", () => {
    it("loads environment config", () => {
        assert.equal(typeof env.port, "number");
        assert.ok(env.jwtSecret.length > 0, "JWT_SECRET should be loaded from .env");
    });

    it("throws if MONGO_URI is missing in connectDB", async () => {
        await assert.rejects(() => connectDB(""), /MONGO_URI is not configured/);
    });
});

describe("User Management API (All 15 Features)", () => {
    let server;
    let baseUrl;
    let usersStore;
    let blacklistStore;
    let borrowsStore;

    const sanitizeDoc = (doc) => {
        if (!doc) return null;
        const copy = { ...doc };
        delete copy.password;
        delete copy.resetPasswordToken;
        delete copy.resetPasswordExpires;
        return copy;
    };

    before(async () => {
        await new Promise((resolve) => {
            server = app.listen(0, () => {
                const { port } = server.address();
                baseUrl = `http://127.0.0.1:${port}`;
                resolve();
            });
        });
    });

    after(async () => {
        await new Promise((resolve) => server.close(resolve));
    });

    beforeEach(() => {
        usersStore = [];
        blacklistStore = new Set();
        borrowsStore = [];

        mock.method(User, "create", async (data) => {
            const doc = {
                _id: new mongoose.Types.ObjectId(),
                role: "student",
                status: "pending",
                tokenVersion: 0,
                resetPasswordToken: null,
                resetPasswordExpires: null,
                createdAt: new Date(),
                updatedAt: new Date(),
                ...data,
                toObject() {
                    return { ...this };
                }
            };
            usersStore.push(doc);
            return doc;
        });

        mock.method(User, "findOne", (filter) => {
            const found = usersStore.find((u) => {
                if (filter.email !== undefined && u.email !== filter.email) return false;
                if (filter.studentId !== undefined && u.studentId !== filter.studentId) return false;
                if (filter.resetPasswordToken !== undefined && u.resetPasswordToken !== filter.resetPasswordToken) return false;
                if (filter.resetPasswordExpires?.$gt && !(u.resetPasswordExpires > filter.resetPasswordExpires.$gt)) return false;
                return true;
            }) || null;
            return makeChainableQuery(found);
        });

        mock.method(User, "findById", (id) => {
            const found = usersStore.find((u) => u._id.toString() === id.toString()) || null;
            return {
                select() {
                    return Promise.resolve(sanitizeDoc(found));
                },
                then(resolve, reject) {
                    return Promise.resolve(found).then(resolve, reject);
                }
            };
        });

        mock.method(User, "find", (filter = {}) => {
            const results = usersStore
                .filter((u) => {
                    if (filter.role && u.role !== filter.role) return false;
                    if (filter.status && u.status !== filter.status) return false;
                    return true;
                })
                .map(sanitizeDoc);
            return makeChainableQuery(results);
        });

        mock.method(User, "findByIdAndUpdate", (id, update) => {
            const user = usersStore.find((u) => u._id.toString() === id.toString()) || null;
            if (user) {
                const setData = update.$set ? update.$set : update;
                for (const [k, v] of Object.entries(setData)) {
                    if (!k.startsWith("$")) {
                        user[k] = v;
                    }
                }
                if (update.$inc) {
                    for (const [k, v] of Object.entries(update.$inc)) {
                        user[k] = (user[k] ?? 0) + v;
                    }
                }
                user.updatedAt = new Date();
            }
            return makeChainableQuery(sanitizeDoc(user));
        });

        mock.method(User, "findByIdAndDelete", (id) => {
            const idx = usersStore.findIndex((u) => u._id.toString() === id.toString());
            const deleted = idx >= 0 ? usersStore.splice(idx, 1)[0] : null;
            return makeChainableQuery(sanitizeDoc(deleted));
        });

        mock.method(TokenBlacklist, "findOneAndUpdate", async ({ tokenHash }) => {
            blacklistStore.add(tokenHash);
            return { tokenHash };
        });

        mock.method(TokenBlacklist, "exists", async ({ tokenHash }) => {
            return blacklistStore.has(tokenHash) ? { _id: "1" } : null;
        });

        mock.method(Borrow, "find", (filter) => {
            const results = borrowsStore.filter((b) => {
                if (filter.studentId && b.studentId.toString() !== filter.studentId.toString()) return false;
                if (filter.status?.$in && !filter.status.$in.includes(b.status)) return false;
                return true;
            });
            return Promise.resolve(results);
        });
    });

    afterEach(() => {
        mock.restoreAll();
    });

    const api = async (path, { method = "GET", body, token } = {}) => {
        const headers = {};
        if (body !== undefined) headers["Content-Type"] = "application/json";
        if (token) headers.Authorization = `Bearer ${token}`;
        const res = await fetch(`${baseUrl}${path}`, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined
        });
        const data = await res.json();
        return { status: res.status, data };
    };

    const registerAndActivateAdmin = async () => {
        const reg = await api("/api/users/register", {
            method: "POST",
            body: {
                fullName: "Admin User",
                email: "admin@example.com",
                studentId: "UGR/00001/16",
                department: "Computer Science",
                password: "Password123"
            }
        });
        assert.equal(reg.status, 201);
        const adminDoc = usersStore.find((u) => u.email === "admin@example.com");
        adminDoc.role = "admin";
        adminDoc.status = "active";

        const login = await api("/api/users/login", {
            method: "POST",
            body: { email: "admin@example.com", password: "Password123" }
        });
        assert.equal(login.status, 200);
        return { adminId: adminDoc._id.toString(), adminToken: login.data.token };
    };

    it("supports full user registration, approval/rejection, login, profile, password, role, block/unblock, logout, and deletion lifecycle", async () => {
        const { adminId, adminToken } = await registerAndActivateAdmin();

        // 1. Register student (starts as pending, password stripped)
        const regStudent = await api("/api/users/register", {
            method: "POST",
            body: {
                fullName: "Student One",
                email: "Student1@Example.com",
                studentId: "UGR/12345/16",
                department: "Software Engineering",
                password: "Password123"
            }
        });
        assert.equal(regStudent.status, 201);
        assert.equal(regStudent.data.user.status, "pending");
        assert.equal(regStudent.data.user.password, undefined);
        const studentId = regStudent.data.user._id;

        // Pending user cannot log in yet
        const pendingLogin = await api("/api/users/login", {
            method: "POST",
            body: { email: "student1@example.com", password: "Password123" }
        });
        assert.equal(pendingLogin.status, 403);

        // Register second student and reject registration (#11)
        const regStudent2 = await api("/api/users/register", {
            method: "POST",
            body: {
                fullName: "Student Two",
                email: "student2@example.com",
                studentId: "UGR/54321/16",
                department: "IT",
                password: "Password123"
            }
        });
        assert.equal(regStudent2.status, 201);
        const student2Id = regStudent2.data.user._id;

        const rejectRes = await api(`/api/users/${student2Id}/reject`, {
            method: "PATCH",
            token: adminToken
        });
        assert.equal(rejectRes.status, 200);
        assert.equal(rejectRes.data.data.status, "rejected");

        // 10. Approve first student registration
        const approveRes = await api(`/api/users/${studentId}/approve`, {
            method: "PATCH",
            token: adminToken
        });
        assert.equal(approveRes.status, 200);
        assert.equal(approveRes.data.data.status, "active");

        // 2. Login approved student
        const loginRes = await api("/api/users/login", {
            method: "POST",
            body: { email: "student1@example.com", password: "Password123" }
        });
        assert.equal(loginRes.status, 200);
        let studentToken = loginRes.data.token;
        assert.ok(studentToken);

        // 5. View All Users (admin only)
        const listForbidden = await api("/api/users", { token: studentToken });
        assert.equal(listForbidden.status, 403);

        const listAll = await api("/api/users?status=active", { token: adminToken });
        assert.equal(listAll.status, 200);
        assert.equal(listAll.data.data.length, 2);

        // 4. View User Details (admin or self; blocked for other students)
        const detailsForbidden = await api(`/api/users/${adminId}`, { token: studentToken });
        assert.equal(detailsForbidden.status, 403);

        const detailsAdmin = await api(`/api/users/${studentId}`, { token: adminToken });
        assert.equal(detailsAdmin.status, 200);
        assert.equal(detailsAdmin.data.data.email, "student1@example.com");

        // 6. View User Profile
        const profileRes = await api("/api/users/profile", { token: studentToken });
        assert.equal(profileRes.status, 200);
        assert.equal(profileRes.data.data.fullName, "Student One");

        // 7. Update User Profile (cannot escalate role via body)
        const updateProfile = await api("/api/users/profile", {
            method: "PATCH",
            token: studentToken,
            body: { fullName: "Student Updated", department: "Data Science", role: "admin" }
        });
        assert.equal(updateProfile.status, 200);
        assert.equal(updateProfile.data.data.fullName, "Student Updated");
        assert.equal(updateProfile.data.data.role, "student");

        // 8. Change Password (invalidates old token)
        const changePw = await api("/api/users/change-password", {
            method: "PATCH",
            token: studentToken,
            body: { currentPassword: "Password123", newPassword: "NewPassword123" }
        });
        assert.equal(changePw.status, 200);

        const staleAfterChange = await api("/api/users/profile", { token: studentToken });
        assert.equal(staleAfterChange.status, 401);

        // 9. Forgot & Reset Password
        const forgotRes = await api("/api/users/forgot-password", {
            method: "POST",
            body: { email: "student1@example.com" }
        });
        assert.equal(forgotRes.status, 200);
        assert.ok(forgotRes.data.resetToken);

        const resetRes = await api("/api/users/reset-password", {
            method: "POST",
            body: { token: forgotRes.data.resetToken, newPassword: "ResetPassword123" }
        });
        assert.equal(resetRes.status, 200);

        const loginAfterReset = await api("/api/users/login", {
            method: "POST",
            body: { email: "student1@example.com", password: "ResetPassword123" }
        });
        assert.equal(loginAfterReset.status, 200);
        studentToken = loginAfterReset.data.token;

        // 3. Logout User (blacklists current token)
        const logoutRes = await api("/api/users/logout", {
            method: "POST",
            token: studentToken
        });
        assert.equal(logoutRes.status, 200);

        const afterLogout = await api("/api/users/profile", { token: studentToken });
        assert.equal(afterLogout.status, 401);

        // Re-login for block/unblock/role tests
        const relogin = await api("/api/users/login", {
            method: "POST",
            body: { email: "student1@example.com", password: "ResetPassword123" }
        });
        studentToken = relogin.data.token;

        // 12. Block User Account (invalidates existing token immediately)
        const blockRes = await api(`/api/users/${studentId}/block`, {
            method: "PATCH",
            token: adminToken
        });
        assert.equal(blockRes.status, 200);
        assert.equal(blockRes.data.data.status, "blocked");

        const whileBlocked = await api("/api/users/profile", { token: studentToken });
        assert.equal(whileBlocked.status, 403);

        // 13. Unblock User Account
        const unblockRes = await api(`/api/users/${studentId}/unblock`, {
            method: "PATCH",
            token: adminToken
        });
        assert.equal(unblockRes.status, 200);
        assert.equal(unblockRes.data.data.status, "active");

        // 14. Update User Role
        const roleRes = await api(`/api/users/${studentId}/role`, {
            method: "PATCH",
            token: adminToken,
            body: { role: "admin" }
        });
        assert.equal(roleRes.status, 200);
        assert.equal(roleRes.data.data.role, "admin");

        // 15. Delete User Account (blocked if active borrowed books exist)
        borrowsStore.push({ studentId, status: "borrowed" });
        const deleteWithActiveBorrow = await api(`/api/users/${studentId}`, {
            method: "DELETE",
            token: adminToken
        });
        assert.equal(deleteWithActiveBorrow.status, 409);

        borrowsStore = [];
        const deleteRes = await api(`/api/users/${studentId}`, {
            method: "DELETE",
            token: adminToken
        });
        assert.equal(deleteRes.status, 200);
    });

    it("enforces validation, self-protection, and query-filter guards", async () => {
        const { adminId, adminToken } = await registerAndActivateAdmin();

        // Empty body should return 400 instead of crashing
        const emptyReg = await api("/api/users/register", { method: "POST" });
        assert.equal(emptyReg.status, 400);

        const emptyLogin = await api("/api/users/login", { method: "POST" });
        assert.equal(emptyLogin.status, 400);

        // Admin cannot block, change role of, or delete themselves
        const selfBlock = await api(`/api/users/${adminId}/block`, {
            method: "PATCH",
            token: adminToken
        });
        assert.equal(selfBlock.status, 400);

        const selfRole = await api(`/api/users/${adminId}/role`, {
            method: "PATCH",
            token: adminToken,
            body: { role: "student" }
        });
        assert.equal(selfRole.status, 400);

        const selfDelete = await api(`/api/users/${adminId}`, {
            method: "DELETE",
            token: adminToken
        });
        assert.equal(selfDelete.status, 400);

        // Invalid status filter rejected
        const badFilter = await api("/api/users?status=hacked", { token: adminToken });
        assert.equal(badFilter.status, 400);

        // Invalid reset token rejected
        const badReset = await api("/api/users/reset-password", {
            method: "POST",
            body: { token: "nonexistent-token", newPassword: "NewPassword123" }
        });
        assert.equal(badReset.status, 400);
    });
});
