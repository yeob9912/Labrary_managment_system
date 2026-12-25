import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import { connectDB } from "../config/db.js";
import {
    createReservationService,
    getReservationsByStudentIdService,
    checkReservationEligibilityService,
    checkExistingReservationService
} from "../service/reservationService.js";

describe("Reservation Service", () => {
    const validId = new mongoose.Types.ObjectId().toString();

    after(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });

    it("should connect to MongoDB", async () => {
        await connectDB();
        assert.equal(mongoose.connection.readyState, 1);
    });

    it("should reject invalid student ID", async () => {
        await assert.rejects(
            () => getReservationsByStudentIdService("invalid-student-id"),
            /Invalid student ID\./
        );
        await assert.rejects(
            () =>
                createReservationService({
                    studentId: "invalid-student-id",
                    bookId: validId
                }),
            /Invalid student ID\./
        );
    });

    it("should reject invalid reservation eligibility IDs", async () => {
        await assert.rejects(
            () => checkReservationEligibilityService("invalid-student-id", validId),
            /Invalid student ID\./
        );
        await assert.rejects(
            () => checkReservationEligibilityService(validId, "invalid-book-id"),
            /Invalid book ID\./
        );
    });

    it("should reject invalid IDs when checking existing reservation", async () => {
        await assert.rejects(
            () => checkExistingReservationService("invalid-student-id", validId),
            /Invalid student ID\./
        );
        await assert.rejects(
            () => checkExistingReservationService(validId, "invalid-book-id"),
            /Invalid book ID\./
        );
    });
});
