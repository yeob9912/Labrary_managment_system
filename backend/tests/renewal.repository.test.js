
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import dotenv from "dotenv";

import Renewal from "../model/renewal.model.js";

import {
    createRenewalRepository,
    getRenewalByIdRepository,
    getAllRenewalsRepository,
    getRenewalsByStudentRepository,
    getRenewalsByBorrowRepository,
    getRenewalsByStatusRepository,
    getRenewalHistoryRepository,
    countApprovedRenewalsRepository,
    checkPendingRenewalRepository,
    updateRenewalRepository,
    approveRenewalRepository,
    rejectRenewalRepository,
    cancelRenewalRepository,
    deleteRenewalRepository,
    getActiveRenewalsRepository
} from "../repository/renewal.repository.js";

dotenv.config();

// Unique IDs for test records
const studentId = new mongoose.Types.ObjectId();
const borrowId = new mongoose.Types.ObjectId();
const anotherBorrowId = new mongoose.Types.ObjectId();

let renewalId;


// Connect to MongoDB before running tests
before(async () => {
    await mongoose.connect(process.env.MONGO_URI);
});


// Remove only the records created by these tests
after(async () => {
    await Renewal.deleteMany({ studentId });
    await mongoose.disconnect();
});


// Helper function to create test renewal data
const createTestRenewal = async (data = {}) => {
    return await createRenewalRepository({
        borrowId,
        studentId,
        requestedDays: 7,
        previousDueDate: new Date("2026-12-30"),
        ...data
    });
};


// 1. Test creating a renewal
test("should create a renewal request", async () => {
    const renewal = await createTestRenewal();

    renewalId = renewal._id;

    assert.ok(renewal._id);
    assert.equal(renewal.status, "pending");
    assert.equal(renewal.requestedDays, 7);
});


// 2. Test finding renewal by ID
test("should get renewal by ID", async () => {
    const renewal = await getRenewalByIdRepository(renewalId);

    assert.ok(renewal);
    assert.equal(
        renewal._id.toString(),
        renewalId.toString()
    );
});


// 3. Test getting all renewals
test("should get all renewals", async () => {
    const renewals = await getAllRenewalsRepository();

    assert.ok(Array.isArray(renewals));
    assert.ok(renewals.length > 0);
});


// 4. Test getting renewals by student
test("should get renewals by student ID", async () => {
    await createTestRenewal({
        borrowId: anotherBorrowId
    });

    const renewals =
        await getRenewalsByStudentRepository(studentId);

    assert.ok(renewals.length >= 2);

    assert.ok(
        renewals.every(
            item => item.studentId.toString() === studentId.toString()
        )
    );
});


// 5. Test getting renewals by borrowing record
test("should get renewals by borrow ID", async () => {
    const renewals =
        await getRenewalsByBorrowRepository(borrowId);

    assert.ok(renewals.length > 0);

    assert.ok(
        renewals.every(
            item => item.borrowId.toString() === borrowId.toString()
        )
    );
});


// 6. Test filtering by status
test("should get pending renewals", async () => {
    const renewals =
        await getRenewalsByStatusRepository("pending");

    assert.ok(
        renewals.every(item => item.status === "pending")
    );
});


// 7. Test renewal history
test("should get renewal history newest first", async () => {
    const renewals =
        await getRenewalHistoryRepository(studentId);

    assert.ok(renewals.length > 0);

    assert.ok(
        renewals[0].createdAt >=
        renewals[renewals.length - 1].createdAt
    );
});


// 8. Test counting approved renewals
test("should count approved renewals", async () => {
    const renewal = await createTestRenewal();

    await approveRenewalRepository(
        renewal._id,
        new mongoose.Types.ObjectId(),
        new Date("2027-01-06")
    );

    const count =
        await countApprovedRenewalsRepository(studentId);

    assert.equal(count, 1);
});


// 9. Test checking pending renewal
test("should find an existing pending renewal", async () => {

    // Create a unique borrowing ID for this test
    const pendingBorrowId = new mongoose.Types.ObjectId();

    const renewal = await createTestRenewal({
        borrowId: pendingBorrowId
    });

    const result = await checkPendingRenewalRepository(
        pendingBorrowId,
        studentId
    );

    assert.ok(result);

    assert.equal(
        result._id.toString(),
        renewal._id.toString()
    );
});


// 10. Test updating a renewal
test("should update a renewal", async () => {
    const renewal = await createTestRenewal();

    const updated = await updateRenewalRepository(
        renewal._id,
        { requestedDays: 5 }
    );

    assert.equal(updated.requestedDays, 5);
});


// 11. Test approving a renewal
test("should approve a renewal", async () => {
    const renewal = await createTestRenewal();

    const adminId = new mongoose.Types.ObjectId();
    const newDueDate = new Date("2027-01-10");

    const approved = await approveRenewalRepository(
        renewal._id,
        adminId,
        newDueDate
    );

    assert.equal(approved.status, "approved");

    assert.equal(
        approved.reviewedBy.toString(),
        adminId.toString()
    );

    assert.equal(
        approved.newDueDate.getTime(),
        newDueDate.getTime()
    );
});


// 12. Test rejecting a renewal
test("should reject a renewal", async () => {
    const renewal = await createTestRenewal();

    const adminId = new mongoose.Types.ObjectId();

    const rejected = await rejectRenewalRepository(
        renewal._id,
        adminId,
        "Renewal policy not satisfied"
    );

    assert.equal(rejected.status, "rejected");

    assert.equal(
        rejected.rejectionReason,
        "Renewal policy not satisfied"
    );
});


// 13. Test cancelling a renewal
test("should cancel a renewal", async () => {
    const renewal = await createTestRenewal();

    const cancelled = await cancelRenewalRepository(
        renewal._id,
        studentId
    );

    assert.equal(cancelled.status, "cancelled");

    assert.equal(
        cancelled.cancelledBy.toString(),
        studentId.toString()
    );

    assert.ok(cancelled.cancelledAt);
});


// 14. Test getting pending and approved renewals
test("should get pending and approved renewals", async () => {
    const renewals = await getActiveRenewalsRepository();

    assert.ok(
        renewals.every(item =>
            ["pending", "approved"].includes(item.status)
        )
    );
});


// 15. Test deleting a renewal
test("should delete a renewal", async () => {
    const renewal = await createTestRenewal();

    const deleted =
        await deleteRenewalRepository(renewal._id);

    assert.ok(deleted);

    const result =
        await getRenewalByIdRepository(renewal._id);

    assert.equal(result, null);
});
