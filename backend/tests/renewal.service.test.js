
import {
    describe,
    it,
    mock,
    beforeEach
} from "node:test";

import assert from "node:assert/strict";
import { mockModule } from "./helpers/mockModule.js";

// --------------------------------------------------
// 1. TEST IDs
// --------------------------------------------------

const STUDENT_ID = "650a1b2c3d4e5f6789012345";
const ADMIN_ID = "650a1b2c3d4e5f6789012346";
const BORROW_ID = "650a1b2c3d4e5f6789012347";
const RENEWAL_ID = "650a1b2c3d4e5f6789012348";

// --------------------------------------------------
// 2. FAKE DATA
// --------------------------------------------------

const fakeStudent = {
    _id: STUDENT_ID,
    role: "student",
    status: "active"
};

const fakeAdmin = {
    _id: ADMIN_ID,
    role: "admin",
    status: "active"
};

const fakeBorrow = {
    _id: BORROW_ID,
    studentId: STUDENT_ID,
    status: "borrowed",
    dueDate: new Date("2026-12-30")
};

const fakeRenewal = {
    _id: RENEWAL_ID,
    studentId: STUDENT_ID,
    borrowId: BORROW_ID,
    requestedDays: 7,
    previousDueDate: fakeBorrow.dueDate,
    status: "pending"
};

const fakeRenewals = [
    fakeRenewal,
    {
        _id: "650a1b2c3d4e5f6789012349",
        studentId: STUDENT_ID,
        borrowId: BORROW_ID,
        requestedDays: 5,
        status: "approved"
    }
];

// --------------------------------------------------
// 3. FAKE REPOSITORY RESPONSES
// --------------------------------------------------

const state = {};

function resetState() {
    Object.assign(state, {
        user: fakeStudent,
        borrow: fakeBorrow,
        renewal: fakeRenewal,
        admin: fakeAdmin,

        allRenewals: fakeRenewals,
        studentRenewals: fakeRenewals,
        borrowRenewals: fakeRenewals,
        statusRenewals: fakeRenewals,
        history: fakeRenewals,
        activeRenewals: fakeRenewals,

        approvedCount: 0,
        pendingRenewal: null,

        createdRenewal: fakeRenewal,
        updatedRenewal: fakeRenewal,
        approvedRenewal: {
            ...fakeRenewal,
            status: "approved"
        },
        rejectedRenewal: {
            ...fakeRenewal,
            status: "rejected"
        },
        cancelledRenewal: {
            ...fakeRenewal,
            status: "cancelled"
        },
        deletedRenewal: fakeRenewal,

        updatedBorrow: null,
        lastApprovalArguments: null
    });
}

// --------------------------------------------------
// 4. MOCK RENEWAL REPOSITORY
// --------------------------------------------------

mockModule(
    new URL(
        "../repository/renewal.repository.js",
        import.meta.url
    ),
    import.meta.url,
    {
        exports: {

            createRenewalRepository: mock.fn(
                async () => state.createdRenewal
            ),

            getRenewalByIdRepository: mock.fn(
                async () => state.renewal
            ),

            getAllRenewalsRepository: mock.fn(
                async () => state.allRenewals
            ),

            getRenewalsByStudentRepository: mock.fn(
                async () => state.studentRenewals
            ),

            getRenewalsByBorrowRepository: mock.fn(
                async () => state.borrowRenewals
            ),

            getRenewalsByStatusRepository: mock.fn(
                async () => state.statusRenewals
            ),

            getRenewalHistoryRepository: mock.fn(
                async () => state.history
            ),

            countApprovedRenewalsRepository: mock.fn(
                async () => state.approvedCount
            ),

            checkPendingRenewalRepository: mock.fn(
                async () => state.pendingRenewal
            ),

            updateRenewalRepository: mock.fn(
                async () => state.updatedRenewal
            ),

            approveRenewalRepository: mock.fn(
                async (...args) => {
                    state.lastApprovalArguments = args;
                    return state.approvedRenewal;
                }
            ),

            rejectRenewalRepository: mock.fn(
                async () => state.rejectedRenewal
            ),

            cancelRenewalRepository: mock.fn(
                async () => state.cancelledRenewal
            ),

            deleteRenewalRepository: mock.fn(
                async () => state.deletedRenewal
            ),

            getActiveRenewalsRepository: mock.fn(
                async () => state.activeRenewals
            )
        }
    }
);

// --------------------------------------------------
// 5. MOCK USER REPOSITORY
// --------------------------------------------------

mockModule(
    new URL(
        "../repository/userRepository.js",
        import.meta.url
    ),
    import.meta.url,
    {
        exports: {
            getUserById: mock.fn(
                async (id) => {
                    if (id === ADMIN_ID) {
                        return state.admin ?? fakeAdmin;
                    }

                    return state.user;
                }
            )
        }
    }
);

// --------------------------------------------------
// 6. MOCK BORROW REPOSITORY
// --------------------------------------------------

mockModule(
    new URL(
        "../repository/borrowRepository.js",
        import.meta.url
    ),
    import.meta.url,
    {
        exports: {

            getBorrowById: mock.fn(
                async () => state.borrow
            ),

            updateBorrow: mock.fn(
                async (id, data) => {
                    state.updatedBorrow = { id, data };
                    return state.updatedBorrow;
                }
            )
        }
    }
);

// --------------------------------------------------
// 7. IMPORT SERVICES AFTER MOCKING
// --------------------------------------------------

const {
    createRenewalService,
    getRenewalByIdService,
    getAllRenewalsService,
    getRenewalsByStudentService,
    getRenewalsByBorrowService,
    getRenewalsByStatusService,
    getRenewalHistoryService,
    countApprovedRenewalsService,
    checkPendingRenewalService,
    updateRenewalService,
    approveRenewalService,
    rejectRenewalService,
    cancelRenewalService,
    deleteRenewalService,
    getActiveRenewalsService
} = await import("../service/renewal.service.js");

// --------------------------------------------------
// 8. TESTS
// --------------------------------------------------

describe("Renewal Service", () => {

    beforeEach(() => {
        resetState();
    });

    // ==============================================
    // 1. CREATE RENEWAL
    // ==============================================

    describe("createRenewalService", () => {

        it("should successfully create a renewal", async () => {

            const result = await createRenewalService({
                studentId: STUDENT_ID,
                borrowId: BORROW_ID,
                requestedDays: 7
            });

            assert.equal(result.studentId, STUDENT_ID);
            assert.equal(result.borrowId, BORROW_ID);
            assert.equal(result.requestedDays, 7);
            assert.equal(result.status, "pending");
        });

        it("should use 7 days by default", async () => {

            const result = await createRenewalService({
                studentId: STUDENT_ID,
                borrowId: BORROW_ID
            });

            assert.equal(result.requestedDays, 7);
        });

        it("should reject invalid requested days", async () => {

            await assert.rejects(
                createRenewalService({
                    studentId: STUDENT_ID,
                    borrowId: BORROW_ID,
                    requestedDays: 8
                }),
                { message: "Requested days must be between 1 and 7." }
            );
        });

        it("should reject a nonexistent student", async () => {

            state.user = null;

            await assert.rejects(
                createRenewalService({
                    studentId: STUDENT_ID,
                    borrowId: BORROW_ID
                }),
                { message: "The user does not exist." }
            );
        });

        it("should reject an inactive student", async () => {

            state.user = {
                ...fakeStudent,
                status: "blocked"
            };

            await assert.rejects(
                createRenewalService({
                    studentId: STUDENT_ID,
                    borrowId: BORROW_ID
                }),
                { message: "You are not eligible to request renewal." }
            );
        });

        it("should reject a non-student user", async () => {

            state.user = fakeAdmin;

            await assert.rejects(
                createRenewalService({
                    studentId: STUDENT_ID,
                    borrowId: BORROW_ID
                }),
                { message: "You are not eligible to request renewal." }
            );
        });

        it("should reject a nonexistent borrow record", async () => {

            state.borrow = null;

            await assert.rejects(
                createRenewalService({
                    studentId: STUDENT_ID,
                    borrowId: BORROW_ID
                }),
                { message: "The borrowing record does not exist." }
            );
        });

        it("should reject a borrow belonging to another student", async () => {

            state.borrow = {
                ...fakeBorrow,
                studentId: ADMIN_ID
            };

            await assert.rejects(
                createRenewalService({
                    studentId: STUDENT_ID,
                    borrowId: BORROW_ID
                }),
                { message: "This borrowing record does not belong to you." }
            );
        });

        it("should reject a returned book", async () => {

            state.borrow = {
                ...fakeBorrow,
                status: "returned"
            };

            await assert.rejects(
                createRenewalService({
                    studentId: STUDENT_ID,
                    borrowId: BORROW_ID
                }),
                { message: "A returned book cannot be renewed." }
            );
        });

        it("should reject when student has 3 approved renewals", async () => {

            state.approvedCount = 3;

            await assert.rejects(
                createRenewalService({
                    studentId: STUDENT_ID,
                    borrowId: BORROW_ID
                }),
                { message: "You have reached the maximum of 3 approved renewals." }
            );
        });

        it("should reject an existing pending renewal", async () => {

            state.pendingRenewal = fakeRenewal;

            await assert.rejects(
                createRenewalService({
                    studentId: STUDENT_ID,
                    borrowId: BORROW_ID
                }),
                { message: "You already have a pending renewal request for this book." }
            );
        });
    });

    // ==============================================
    // 2. GET RENEWAL BY ID
    // ==============================================

    describe("getRenewalByIdService", () => {

        it("should successfully get a renewal by ID", async () => {

            const result = await getRenewalByIdService(RENEWAL_ID);

            assert.deepEqual(result, fakeRenewal);
        });

        it("should reject an invalid renewal ID", async () => {

            await assert.rejects(
                getRenewalByIdService("invalid"),
                { message: "Invalid renewal ID." }
            );
        });

        it("should reject a nonexistent renewal", async () => {

            state.renewal = null;

            await assert.rejects(
                getRenewalByIdService(RENEWAL_ID),
                { message: "The renewal does not exist." }
            );
        });
    });

    // ==============================================
    // 3. GET ALL RENEWALS
    // ==============================================

    describe("getAllRenewalsService", () => {

        it("should successfully get all renewals", async () => {

            const result = await getAllRenewalsService();

            assert.deepEqual(result, fakeRenewals);
            assert.equal(result.length, 2);
        });
    });

    // ==============================================
    // 4. GET RENEWALS BY STUDENT
    // ==============================================

    describe("getRenewalsByStudentService", () => {

        it("should successfully get renewals by student", async () => {

            const result = await getRenewalsByStudentService(STUDENT_ID);

            assert.deepEqual(result, fakeRenewals);
        });

        it("should reject an invalid student ID", async () => {

            await assert.rejects(
                getRenewalsByStudentService("invalid"),
                { message: "Invalid student ID." }
            );
        });

        it("should reject a nonexistent student", async () => {

            state.user = null;

            await assert.rejects(
                getRenewalsByStudentService(STUDENT_ID),
                { message: "The student does not exist." }
            );
        });
    });

    // ==============================================
    // 5. GET RENEWALS BY BORROW
    // ==============================================

    describe("getRenewalsByBorrowService", () => {

        it("should successfully get renewals by borrow", async () => {

            const result = await getRenewalsByBorrowService(BORROW_ID);

            assert.deepEqual(result, fakeRenewals);
        });

        it("should reject an invalid borrow ID", async () => {

            await assert.rejects(
                getRenewalsByBorrowService("invalid"),
                { message: "Invalid borrow ID." }
            );
        });

        it("should reject a nonexistent borrow", async () => {

            state.borrow = null;

            await assert.rejects(
                getRenewalsByBorrowService(BORROW_ID),
                { message: "The borrow record does not exist." }
            );
        });
    });

    // ==============================================
    // 6. GET RENEWALS BY STATUS
    // ==============================================

    describe("getRenewalsByStatusService", () => {

        it("should successfully get pending renewals", async () => {

            const result = await getRenewalsByStatusService("pending");

            assert.deepEqual(result, fakeRenewals);
        });

        it("should reject an invalid status", async () => {

            await assert.rejects(
                getRenewalsByStatusService("unknown"),
                { message: "Invalid renewal status." }
            );
        });
    });

    // ==============================================
    // 7. GET RENEWAL HISTORY
    // ==============================================

    describe("getRenewalHistoryService", () => {

        it("should successfully get renewal history", async () => {

            const result = await getRenewalHistoryService(STUDENT_ID);

            assert.deepEqual(result, fakeRenewals);
        });

        it("should reject an invalid student ID", async () => {

            await assert.rejects(
                getRenewalHistoryService("invalid"),
                { message: "Invalid student ID." }
            );
        });

        it("should reject a nonexistent student", async () => {

            state.user = null;

            await assert.rejects(
                getRenewalHistoryService(STUDENT_ID),
                { message: "The student does not exist." }
            );
        });
    });

    // ==============================================
    // 8. COUNT APPROVED RENEWALS
    // ==============================================

    describe("countApprovedRenewalsService", () => {

        it("should successfully count approved renewals", async () => {

            state.approvedCount = 2;

            const result = await countApprovedRenewalsService(STUDENT_ID);

            assert.equal(result, 2);
        });

        it("should reject an invalid student ID", async () => {

            await assert.rejects(
                countApprovedRenewalsService("invalid"),
                { message: "Invalid student ID." }
            );
        });

        it("should reject a nonexistent student", async () => {

            state.user = null;

            await assert.rejects(
                countApprovedRenewalsService(STUDENT_ID),
                { message: "The student does not exist." }
            );
        });
    });

    // ==============================================
    // 9. CHECK PENDING RENEWAL
    // ==============================================

    describe("checkPendingRenewalService", () => {

        it("should successfully check a pending renewal", async () => {

            state.pendingRenewal = fakeRenewal;

            const result = await checkPendingRenewalService(
                BORROW_ID,
                STUDENT_ID
            );

            assert.deepEqual(result, fakeRenewal);
        });

        it("should reject an invalid borrow ID", async () => {

            await assert.rejects(
                checkPendingRenewalService("invalid", STUDENT_ID),
                { message: "Invalid borrow ID." }
            );
        });

        it("should reject an invalid student ID", async () => {

            await assert.rejects(
                checkPendingRenewalService(BORROW_ID, "invalid"),
                { message: "Invalid student ID." }
            );
        });

        it("should reject a nonexistent student", async () => {

            state.user = null;

            await assert.rejects(
                checkPendingRenewalService(BORROW_ID, STUDENT_ID),
                { message: "The student does not exist." }
            );
        });

        it("should reject a nonexistent borrow", async () => {

            state.borrow = null;

            await assert.rejects(
                checkPendingRenewalService(BORROW_ID, STUDENT_ID),
                { message: "The borrow record does not exist." }
            );
        });
    });

    // ==============================================
    // 10. UPDATE RENEWAL
    // ==============================================

    describe("updateRenewalService", () => {

        it("should successfully update a pending renewal", async () => {

            const updateData = {
                requestedDays: 5
            };

            state.updatedRenewal = {
                ...fakeRenewal,
                requestedDays: 5
            };

            const result = await updateRenewalService(
                RENEWAL_ID,
                updateData
            );

            assert.equal(result.requestedDays, 5);
        });

        it("should reject an invalid renewal ID", async () => {

            await assert.rejects(
                updateRenewalService("invalid", {}),
                { message: "Invalid renewal ID." }
            );
        });

        it("should reject a nonexistent renewal", async () => {

            state.renewal = null;

            await assert.rejects(
                updateRenewalService(RENEWAL_ID, {}),
                { message: "The renewal does not exist." }
            );
        });

        it("should reject updating a non-pending renewal", async () => {

            state.renewal = {
                ...fakeRenewal,
                status: "approved"
            };

            await assert.rejects(
                updateRenewalService(RENEWAL_ID, {}),
                { message: "This renewal is not eligible for updating." }
            );
        });
    });

    // ==============================================
    // 11. APPROVE RENEWAL
    // ==============================================

    describe("approveRenewalService", () => {

        it("should successfully approve a renewal", async () => {

            const result = await approveRenewalService(
                RENEWAL_ID,
                ADMIN_ID
            );

            assert.equal(result.status, "approved");

            assert.ok(state.updatedBorrow);

            assert.equal(
                state.updatedBorrow.id,
                BORROW_ID
            );

            const expectedDate = new Date(fakeBorrow.dueDate);
            expectedDate.setDate(expectedDate.getDate() + 7);

            assert.deepEqual(
                state.updatedBorrow.data.dueDate,
                expectedDate
            );
        });

        it("should reject an invalid renewal ID", async () => {

            await assert.rejects(
                approveRenewalService("invalid", ADMIN_ID),
                { message: "Invalid renewal ID." }
            );
        });

        it("should reject an invalid admin ID", async () => {

            await assert.rejects(
                approveRenewalService(RENEWAL_ID, "invalid"),
                { message: "Invalid admin ID." }
            );
        });

        it("should reject a nonexistent renewal", async () => {

            state.renewal = null;

            await assert.rejects(
                approveRenewalService(RENEWAL_ID, ADMIN_ID),
                { message: "This renewal does not exist." }
            );
        });

        it("should reject approval of a non-pending renewal", async () => {

            state.renewal = {
                ...fakeRenewal,
                status: "approved"
            };

            await assert.rejects(
                approveRenewalService(RENEWAL_ID, ADMIN_ID),
                { message: "This renewal is not eligible for approval." }
            );
        });

        it("should reject a user who is not an admin", async () => {

            state.admin = {
                ...fakeStudent,
                role: "student"
            };

            await assert.rejects(
                approveRenewalService(RENEWAL_ID, ADMIN_ID),
                { message: "You are not eligible to approve renewals." }
            );
        });

        it("should reject when the borrow record does not exist", async () => {

            state.borrow = null;

            await assert.rejects(
                approveRenewalService(RENEWAL_ID, ADMIN_ID),
                { message: "The borrowing record does not exist." }
            );
        });

        it("should reject when the student has 3 approved renewals", async () => {

            state.approvedCount = 3;

            await assert.rejects(
                approveRenewalService(RENEWAL_ID, ADMIN_ID),
                { message: "The student has reached the maximum of 3 approved renewals." }
            );
        });
    });

    // ==============================================
    // 12. REJECT RENEWAL
    // ==============================================

    describe("rejectRenewalService", () => {

        it("should successfully reject a renewal", async () => {

            const result = await rejectRenewalService(
                RENEWAL_ID,
                ADMIN_ID,
                "Book is overdue."
            );

            assert.equal(result.status, "rejected");
        });

        it("should allow rejection without a reason", async () => {

            const result = await rejectRenewalService(
                RENEWAL_ID,
                ADMIN_ID
            );

            assert.equal(result.status, "rejected");
        });

        it("should reject an invalid renewal ID", async () => {

            await assert.rejects(
                rejectRenewalService("invalid", ADMIN_ID),
                { message: "Invalid renewal ID." }
            );
        });

        it("should reject an invalid admin ID", async () => {

            await assert.rejects(
                rejectRenewalService(RENEWAL_ID, "invalid"),
                { message: "Invalid admin ID." }
            );
        });

        it("should reject a nonexistent renewal", async () => {

            state.renewal = null;

            await assert.rejects(
                rejectRenewalService(RENEWAL_ID, ADMIN_ID),
                { message: "The renewal does not exist." }
            );
        });

        it("should reject rejection of a non-pending renewal", async () => {

            state.renewal = {
                ...fakeRenewal,
                status: "approved"
            };

            await assert.rejects(
                rejectRenewalService(RENEWAL_ID, ADMIN_ID),
                { message: "Only pending renewals can be rejected." }
            );
        });
    });

    // ==============================================
    // 13. CANCEL RENEWAL
    // ==============================================

    describe("cancelRenewalService", () => {

        it("should successfully cancel a pending renewal", async () => {

            const result = await cancelRenewalService(
                RENEWAL_ID,
                STUDENT_ID
            );

            assert.equal(result.status, "cancelled");
        });

        it("should reject an invalid renewal ID", async () => {

            await assert.rejects(
                cancelRenewalService("invalid", STUDENT_ID),
                { message: "Invalid renewal ID." }
            );
        });

        it("should reject an invalid student ID", async () => {

            await assert.rejects(
                cancelRenewalService(RENEWAL_ID, "invalid"),
                { message: "Invalid student ID." }
            );
        });

        it("should reject a nonexistent renewal", async () => {

            state.renewal = null;

            await assert.rejects(
                cancelRenewalService(RENEWAL_ID, STUDENT_ID),
                { message: "The renewal does not exist." }
            );
        });

        it("should reject cancellation by another student", async () => {

            state.renewal = {
                ...fakeRenewal,
                studentId: ADMIN_ID
            };

            await assert.rejects(
                cancelRenewalService(RENEWAL_ID, STUDENT_ID),
                { message: "This renewal does not belong to you." }
            );
        });

        it("should reject cancellation of a non-pending renewal", async () => {

            state.renewal = {
                ...fakeRenewal,
                status: "approved"
            };

            await assert.rejects(
                cancelRenewalService(RENEWAL_ID, STUDENT_ID),
                { message: "Only pending renewals can be cancelled." }
            );
        });
    });

    // ==============================================
    // 14. DELETE RENEWAL
    // ==============================================

    describe("deleteRenewalService", () => {

        it("should successfully delete a renewal", async () => {

            const result = await deleteRenewalService(RENEWAL_ID);

            assert.deepEqual(result, fakeRenewal);
        });

        it("should reject an invalid renewal ID", async () => {

            await assert.rejects(
                deleteRenewalService("invalid"),
                { message: "Invalid renewal ID." }
            );
        });

        it("should reject a nonexistent renewal", async () => {

            state.renewal = null;

            await assert.rejects(
                deleteRenewalService(RENEWAL_ID),
                { message: "The renewal does not exist." }
            );
        });
    });

    // ==============================================
    // 15. GET ACTIVE RENEWALS
    // ==============================================

    describe("getActiveRenewalsService", () => {

        it("should successfully get active renewals", async () => {

            const result = await getActiveRenewalsService();

            assert.deepEqual(result, fakeRenewals);
            assert.equal(result.length, 2);
        });
    });

});
