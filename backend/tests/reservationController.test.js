import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import sinon from "sinon";

import Reservation from "../model/reservationModel.js";
import User from "../model/usermodel.js";
import Book from "../model/bookModel.js";
import Borrow from "../model/borrowModel.js";

import {
    createReservationController,
    getReservationByIdController,
    getAllReservationsController,
    getReservationsByStudentIdController,
    getReservationsByBookIdController,
    cancelReservationController,
    approveReservationController,
    rejectReservationController,
    getReservationsByStatusController,
    checkReservationEligibilityController,
    checkExistingReservationController,
    fulfillReservationController,
    hideReservationRecordController,
    unhideReservationRecordController,
    deleteReservationPermanentlyController,
    getHiddenReservationsController,
    getReservationsByStudentIdAndBookIdController,
    expireOverdueReservationsController
} from "../controller/reservationController.js";

const createMockRes = () => {
    const res = {};
    res.status = sinon.stub().returns(res);
    res.json = sinon.stub().returns(res);
    return res;
};

const stubUserLookup = (usersById) => {
    sinon.stub(User, "findById").callsFake((id) => ({
        select: sinon.stub().resolves(usersById[id?.toString()] ?? null)
    }));
};

describe("Reservation Controller", () => {
    const studentId = new mongoose.Types.ObjectId().toString();
    const adminId = new mongoose.Types.ObjectId().toString();
    const bookId = new mongoose.Types.ObjectId().toString();
    const reservationId = new mongoose.Types.ObjectId().toString();
    const borrowId = new mongoose.Types.ObjectId().toString();

    afterEach(() => {
        sinon.restore();
    });

    it("creates a reservation and returns 201", async () => {
        const created = { _id: reservationId, studentId, bookId, status: "pending" };
        stubUserLookup({ [studentId]: { _id: studentId, role: "student", status: "active" } });
        sinon.stub(Book, "findById").resolves({ _id: bookId, availableCopies: 0 });
        sinon.stub(Reservation, "findOne").resolves(null);
        sinon.stub(Reservation, "countDocuments").resolves(0);
        sinon.stub(Reservation, "create").resolves(created);

        const req = { user: { id: studentId }, body: { bookId } };
        const res = createMockRes();
        const next = sinon.stub();

        await createReservationController(req, res, next);

        assert.equal(res.status.calledOnceWithExactly(201), true);
        assert.equal(res.json.firstCall.args[0].success, true);
        assert.deepEqual(res.json.firstCall.args[0].data, created);
        assert.equal(next.called, false);
    });

    it("retrieves reservation by ID and forwards invalid ID errors to next()", async () => {
        const doc = { _id: reservationId, studentId, bookId };
        sinon.stub(Reservation, "findById").resolves(doc);

        const res = createMockRes();
        const next = sinon.stub();
        await getReservationByIdController({ params: { id: reservationId } }, res, next);
        assert.equal(res.status.calledOnceWithExactly(200), true);
        assert.deepEqual(res.json.firstCall.args[0].data, doc);

        const badNext = sinon.stub();
        await getReservationByIdController({ params: { id: "bad-id" } }, createMockRes(), badNext);
        assert.equal(badNext.calledOnce, true);
        assert.match(badNext.firstCall.args[0].message, /Invalid reservation ID\./);
    });

    it("retrieves all, student, book, status, hidden, and student+book reservations", async () => {
        const list = [{ _id: reservationId, studentId, bookId, status: "pending" }];
        stubUserLookup({ [studentId]: { _id: studentId, role: "student", status: "active" } });
        sinon.stub(Book, "findById").resolves({ _id: bookId });
        sinon.stub(Reservation, "find").resolves(list);

        const next = sinon.stub();
        for (const [fn, req] of [
            [getAllReservationsController, {}],
            [getReservationsByStudentIdController, { params: { studentId } }],
            [getReservationsByBookIdController, { params: { bookId } }],
            [getReservationsByStatusController, { params: { status: "pending" } }],
            [getHiddenReservationsController, { user: { id: adminId } }],
            [getReservationsByStudentIdAndBookIdController, { user: { id: studentId }, params: { bookId } }]
        ]) {
            const res = createMockRes();
            await fn(req, res, next);
            assert.equal(res.status.calledOnceWithExactly(200), true);
            assert.deepEqual(res.json.firstCall.args[0].data, list);
        }
        assert.equal(next.called, false);
    });

    it("cancels, approves, and rejects a pending reservation", async () => {
        sinon.stub(Reservation, "findById").resolves({
            _id: reservationId,
            studentId,
            status: "pending"
        });
        const updateStub = sinon.stub(Reservation, "findByIdAndUpdate");
        updateStub.onCall(0).resolves({ _id: reservationId, status: "cancelled" });
        updateStub.onCall(1).resolves({ _id: reservationId, status: "approved" });
        updateStub.onCall(2).resolves({ _id: reservationId, status: "rejected", rejectionReason: "No stock" });

        const next = sinon.stub();

        const cancelRes = createMockRes();
        await cancelReservationController(
            { params: { id: reservationId }, user: { id: studentId } },
            cancelRes,
            next
        );
        assert.equal(cancelRes.json.firstCall.args[0].data.status, "cancelled");

        const approveRes = createMockRes();
        await approveReservationController(
            { params: { id: reservationId }, user: { id: adminId } },
            approveRes,
            next
        );
        assert.equal(approveRes.json.firstCall.args[0].data.status, "approved");

        const rejectRes = createMockRes();
        await rejectReservationController(
            { params: { id: reservationId }, user: { id: adminId }, body: { reason: "No stock" } },
            rejectRes,
            next
        );
        assert.equal(rejectRes.json.firstCall.args[0].data.status, "rejected");
        assert.equal(next.called, false);
    });

    it("checks reservation eligibility and existing reservation", async () => {
        stubUserLookup({ [studentId]: { _id: studentId, role: "student", status: "active" } });
        sinon.stub(Book, "findById").resolves({ _id: bookId, availableCopies: 0 });
        sinon.stub(Reservation, "findOne").resolves(null);

        const next = sinon.stub();

        const eligRes = createMockRes();
        await checkReservationEligibilityController(
            { user: { id: studentId }, body: { bookId } },
            eligRes,
            next
        );
        assert.equal(eligRes.status.calledOnceWithExactly(200), true);
        assert.equal(eligRes.json.firstCall.args[0].data, true);

        const existRes = createMockRes();
        await checkExistingReservationController(
            { user: { id: studentId }, body: { bookId } },
            existRes,
            next
        );
        assert.equal(existRes.status.calledOnceWithExactly(200), true);
        assert.equal(existRes.json.firstCall.args[0].data, false);
        assert.equal(next.called, false);
    });

    it("fulfills a ready reservation", async () => {
        stubUserLookup({
            [adminId]: { _id: adminId, role: "admin", status: "active" },
            [studentId]: { _id: studentId, role: "student", status: "active" }
        });
        sinon.stub(Book, "findById").resolves({ _id: bookId, availableCopies: 1 });
        sinon.stub(Reservation, "findById").resolves({
            _id: reservationId,
            studentId,
            bookId,
            status: "ready_for_collection"
        });
        sinon.stub(Borrow, "findOne").resolves(null);
        sinon.stub(Borrow, "countDocuments").resolves(0);
        sinon.stub(Borrow, "create").resolves({ _id: borrowId, studentId, bookId });
        sinon.stub(Reservation, "findByIdAndUpdate").resolves({
            _id: reservationId,
            status: "fulfilled",
            borrowId
        });

        const res = createMockRes();
        const next = sinon.stub();
        await fulfillReservationController(
            { params: { id: reservationId }, user: { id: adminId } },
            res,
            next
        );

        assert.equal(res.status.calledOnceWithExactly(200), true);
        assert.equal(res.json.firstCall.args[0].data.status, "fulfilled");
        assert.equal(res.json.firstCall.args[0].data.borrowId, borrowId);
        assert.equal(next.called, false);
    });

    it("hides, unhides, and permanently deletes a reservation", async () => {
        const findByIdStub = sinon.stub(Reservation, "findById");
        findByIdStub.onCall(0).resolves({ _id: reservationId, isHidden: false });
        findByIdStub.onCall(1).resolves({ _id: reservationId, isHidden: true });
        findByIdStub.onCall(2).resolves({ _id: reservationId });

        const updateStub = sinon.stub(Reservation, "findByIdAndUpdate");
        updateStub.onCall(0).resolves({ _id: reservationId, isHidden: true });
        updateStub.onCall(1).resolves({ _id: reservationId, isHidden: false });
        sinon.stub(Reservation, "findByIdAndDelete").resolves({ _id: reservationId });

        const next = sinon.stub();

        const hideRes = createMockRes();
        await hideReservationRecordController({ params: { id: reservationId }, user: { id: adminId } }, hideRes, next);
        assert.equal(hideRes.json.firstCall.args[0].data.isHidden, true);

        const unhideRes = createMockRes();
        await unhideReservationRecordController({ params: { id: reservationId }, user: { id: adminId } }, unhideRes, next);
        assert.equal(unhideRes.json.firstCall.args[0].data.isHidden, false);

        const deleteRes = createMockRes();
        await deleteReservationPermanentlyController({ params: { id: reservationId }, user: { id: adminId } }, deleteRes, next);
        assert.equal(deleteRes.status.calledOnceWithExactly(200), true);
        assert.equal(next.called, false);
    });

    it("expires overdue ready reservations", async () => {
        const overdue = [{ _id: reservationId, status: "ready_for_collection" }];
        const expiredDoc = { _id: reservationId, status: "expired" };
        sinon.stub(Reservation, "find").returns({
            sort: sinon.stub().resolves(overdue)
        });
        sinon.stub(Reservation, "findByIdAndUpdate").resolves(expiredDoc);

        const res = createMockRes();
        const next = sinon.stub();
        await expireOverdueReservationsController({}, res, next);

        assert.equal(res.status.calledOnceWithExactly(200), true);
        assert.deepEqual(res.json.firstCall.args[0].data, [expiredDoc]);
        assert.equal(next.called, false);
    });
});
