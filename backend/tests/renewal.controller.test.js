
import { describe, it, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mockModule } from "./helpers/mockModule.js";

// ============================================
// 1. MOCK SERVICE FUNCTIONS
// ============================================

const serviceErrors = {};
const serviceResults = {};

const createServiceMock = (name) => {
    return mock.fn(async (...args) => {
        if (serviceErrors[name]) {
            throw serviceErrors[name];
        }

        return serviceResults[name];
    });
};

const serviceMocks = {
    createRenewalService: createServiceMock("createRenewalService"),
    getRenewalByIdService: createServiceMock("getRenewalByIdService"),
    getAllRenewalsService: createServiceMock("getAllRenewalsService"),
    getRenewalsByStudentService: createServiceMock("getRenewalsByStudentService"),
    getRenewalsByBorrowService: createServiceMock("getRenewalsByBorrowService"),
    getRenewalsByStatusService: createServiceMock("getRenewalsByStatusService"),
    getRenewalHistoryService: createServiceMock("getRenewalHistoryService"),
    countApprovedRenewalsService: createServiceMock("countApprovedRenewalsService"),
    checkPendingRenewalService: createServiceMock("checkPendingRenewalService"),
    updateRenewalService: createServiceMock("updateRenewalService"),
    approveRenewalService: createServiceMock("approveRenewalService"),
    rejectRenewalService: createServiceMock("rejectRenewalService"),
    cancelRenewalService: createServiceMock("cancelRenewalService"),
    deleteRenewalService: createServiceMock("deleteRenewalService"),
    getActiveRenewalsService: createServiceMock("getActiveRenewalsService")
};

// ============================================
// 2. MOCK SERVICE MODULE
// ============================================

mockModule("../service/renewal.service.js", import.meta.url, {
    exports: serviceMocks
});

// ============================================
// 3. IMPORT CONTROLLERS
// ============================================

const {
    createRenewalController,
    getRenewalByIdController,
    getAllRenewalsController,
    getRenewalsByStudentController,
    getRenewalsByBorrowController,
    getRenewalsByStatusController,
    getRenewalHistoryController,
    countApprovedRenewalsController,
    checkPendingRenewalController,
    updateRenewalController,
    approveRenewalController,
    rejectRenewalController,
    cancelRenewalController,
    deleteRenewalController,
    getActiveRenewalsController
} = await import("../controller/renewal.controller.js");

// ============================================
// 4. TEST DATA
// ============================================

const STUDENT_ID = "650a1b2c3d4e5f6789012345";
const ADMIN_ID = "650a1b2c3d4e5f6789012346";
const BORROW_ID = "650a1b2c3d4e5f6789012347";
const RENEWAL_ID = "650a1b2c3d4e5f6789012348";

const fakeResult = {
    _id: RENEWAL_ID,
    studentId: STUDENT_ID,
    borrowId: BORROW_ID,
    requestedDays: 7,
    status: "pending"
};

// ============================================
// 5. RESET STATE BEFORE EACH TEST
// ============================================

beforeEach(() => {
    for (const name of Object.keys(serviceMocks)) {
        serviceErrors[name] = null;
        serviceResults[name] = fakeResult;
    }
});

// ============================================
// 6. MOCK RESPONSE OBJECT
// ============================================

const createResponse = () => {
    const res = {
        statusCode: undefined,
        responseData: undefined,

        status: mock.fn(function (code) {
            this.statusCode = code;
            return this;
        }),

        json: mock.fn(function (data) {
            this.responseData = data;
            return this;
        })
    };

    return res;
};

// ============================================
// 7. REUSABLE SUCCESS TEST
// ============================================

const expectSuccess = async (
    controller,
    req,
    serviceName,
    expectedArguments,
    statusCode = 200
) => {
    const res = createResponse();
    const next = mock.fn();

    await controller(req, res, next);

    // Check service arguments
    const serviceCall = serviceMocks[serviceName].mock.calls.at(-1);

    assert.deepEqual(
        serviceCall.arguments,
        expectedArguments
    );

    // Check HTTP status
    assert.equal(res.statusCode, statusCode);

    // Check successful response
    assert.equal(res.responseData.success, true);
    assert.ok(res.responseData.message);
    assert.deepEqual(
        res.responseData.data,
        serviceResults[serviceName]
    );

    // Check error handling
    assert.equal(next.mock.callCount(), 0);
};

// ============================================
// 8. REUSABLE ERROR TEST
// ============================================

const expectError = async (
    controller,
    req,
    serviceName
) => {
    const error = new Error("Service operation failed.");

    serviceErrors[serviceName] = error;

    const res = createResponse();
    const next = mock.fn();

    await controller(req, res, next);

    // Check whether error is passed to next()
    assert.equal(next.mock.callCount(), 1);

    assert.equal(
        next.mock.calls.at(-1).arguments[0],
        error
    );

    // No success response should be sent
    assert.equal(res.statusCode, undefined);
    assert.equal(res.json.mock.callCount(), 0);
};

// ============================================
// 9. CONTROLLER TESTS
// ============================================

describe("Renewal Controller", () => {

    // ----------------------------------------
    // CREATE RENEWAL
    // ----------------------------------------

    describe("createRenewalController", () => {

        it("should successfully create a renewal", async () => {

            const req = {
                body: {
                    borrowId: BORROW_ID,
                    requestedDays: 7
                },
                user: {
                    id: STUDENT_ID
                }
            };

            await expectSuccess(
                createRenewalController,
                req,
                "createRenewalService",
                [{
                    studentId: STUDENT_ID,
                    borrowId: BORROW_ID,
                    requestedDays: 7
                }],
                201
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                body: {
                    borrowId: BORROW_ID,
                    requestedDays: 7
                },
                user: {
                    id: STUDENT_ID
                }
            };

            await expectError(
                createRenewalController,
                req,
                "createRenewalService"
            );
        });
    });

    // ----------------------------------------
    // GET RENEWAL BY ID
    // ----------------------------------------

    describe("getRenewalByIdController", () => {

        it("should successfully get a renewal by ID", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                }
            };

            await expectSuccess(
                getRenewalByIdController,
                req,
                "getRenewalByIdService",
                [RENEWAL_ID]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                }
            };

            await expectError(
                getRenewalByIdController,
                req,
                "getRenewalByIdService"
            );
        });
    });

    // ----------------------------------------
    // GET ALL RENEWALS
    // ----------------------------------------

    describe("getAllRenewalsController", () => {

        it("should successfully get all renewals", async () => {

            const req = {};

            await expectSuccess(
                getAllRenewalsController,
                req,
                "getAllRenewalsService",
                []
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {};

            await expectError(
                getAllRenewalsController,
                req,
                "getAllRenewalsService"
            );
        });
    });

    // ----------------------------------------
    // GET RENEWALS BY STUDENT
    // ----------------------------------------

    describe("getRenewalsByStudentController", () => {

        it("should successfully get renewals by student", async () => {

            const req = {
                user: {
                    id: STUDENT_ID
                }
            };

            await expectSuccess(
                getRenewalsByStudentController,
                req,
                "getRenewalsByStudentService",
                [STUDENT_ID]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                user: {
                    id: STUDENT_ID
                }
            };

            await expectError(
                getRenewalsByStudentController,
                req,
                "getRenewalsByStudentService"
            );
        });
    });

    // ----------------------------------------
    // GET RENEWALS BY BORROW
    // ----------------------------------------

    describe("getRenewalsByBorrowController", () => {

        it("should successfully get renewals by borrow", async () => {

            const req = {
                params: {
                    borrowId: BORROW_ID
                }
            };

            await expectSuccess(
                getRenewalsByBorrowController,
                req,
                "getRenewalsByBorrowService",
                [BORROW_ID]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                params: {
                    borrowId: BORROW_ID
                }
            };

            await expectError(
                getRenewalsByBorrowController,
                req,
                "getRenewalsByBorrowService"
            );
        });
    });

    // ----------------------------------------
    // GET RENEWALS BY STATUS
    // ----------------------------------------

    describe("getRenewalsByStatusController", () => {

        it("should successfully get renewals by status", async () => {

            const req = {
                query: {
                    status: "pending"
                }
            };

            await expectSuccess(
                getRenewalsByStatusController,
                req,
                "getRenewalsByStatusService",
                ["pending"]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                query: {
                    status: "invalid"
                }
            };

            await expectError(
                getRenewalsByStatusController,
                req,
                "getRenewalsByStatusService"
            );
        });
    });

    // ----------------------------------------
    // GET RENEWAL HISTORY
    // ----------------------------------------

    describe("getRenewalHistoryController", () => {

        it("should successfully get renewal history", async () => {

            const req = {
                user: {
                    id: STUDENT_ID
                }
            };

            await expectSuccess(
                getRenewalHistoryController,
                req,
                "getRenewalHistoryService",
                [STUDENT_ID]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                user: {
                    id: STUDENT_ID
                }
            };

            await expectError(
                getRenewalHistoryController,
                req,
                "getRenewalHistoryService"
            );
        });
    });

    // ----------------------------------------
    // COUNT APPROVED RENEWALS
    // ----------------------------------------

    describe("countApprovedRenewalsController", () => {

        it("should successfully count approved renewals", async () => {

            const req = {
                user: {
                    id: STUDENT_ID
                }
            };

            await expectSuccess(
                countApprovedRenewalsController,
                req,
                "countApprovedRenewalsService",
                [STUDENT_ID]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                user: {
                    id: STUDENT_ID
                }
            };

            await expectError(
                countApprovedRenewalsController,
                req,
                "countApprovedRenewalsService"
            );
        });
    });

    // ----------------------------------------
    // CHECK PENDING RENEWAL
    // ----------------------------------------

    describe("checkPendingRenewalController", () => {

        it("should successfully check pending renewal", async () => {

            const req = {
                params: {
                    borrowId: BORROW_ID
                },
                user: {
                    id: STUDENT_ID
                }
            };

            await expectSuccess(
                checkPendingRenewalController,
                req,
                "checkPendingRenewalService",
                [BORROW_ID, STUDENT_ID]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                params: {
                    borrowId: BORROW_ID
                },
                user: {
                    id: STUDENT_ID
                }
            };

            await expectError(
                checkPendingRenewalController,
                req,
                "checkPendingRenewalService"
            );
        });
    });

    // ----------------------------------------
    // UPDATE RENEWAL
    // ----------------------------------------

    describe("updateRenewalController", () => {

        it("should successfully update a renewal", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                },
                body: {
                    requestedDays: 5
                }
            };

            await expectSuccess(
                updateRenewalController,
                req,
                "updateRenewalService",
                [
                    RENEWAL_ID,
                    {
                        requestedDays: 5
                    }
                ]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                },
                body: {
                    requestedDays: 5
                }
            };

            await expectError(
                updateRenewalController,
                req,
                "updateRenewalService"
            );
        });
    });

    // ----------------------------------------
    // APPROVE RENEWAL
    // ----------------------------------------

    describe("approveRenewalController", () => {

        it("should successfully approve a renewal", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                },
                user: {
                    id: ADMIN_ID
                }
            };

            await expectSuccess(
                approveRenewalController,
                req,
                "approveRenewalService",
                [RENEWAL_ID, ADMIN_ID]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                },
                user: {
                    id: ADMIN_ID
                }
            };

            await expectError(
                approveRenewalController,
                req,
                "approveRenewalService"
            );
        });
    });

    // ----------------------------------------
    // REJECT RENEWAL
    // ----------------------------------------

    describe("rejectRenewalController", () => {

        it("should successfully reject a renewal with a reason", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                },
                user: {
                    id: ADMIN_ID
                },
                body: {
                    rejectionReason: "Renewal requirements not met."
                }
            };

            await expectSuccess(
                rejectRenewalController,
                req,
                "rejectRenewalService",
                [
                    RENEWAL_ID,
                    ADMIN_ID,
                    "Renewal requirements not met."
                ]
            );
        });

        it("should allow rejection without a reason", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                },
                user: {
                    id: ADMIN_ID
                },
                body: {}
            };

            await expectSuccess(
                rejectRenewalController,
                req,
                "rejectRenewalService",
                [
                    RENEWAL_ID,
                    ADMIN_ID,
                    null
                ]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                },
                user: {
                    id: ADMIN_ID
                },
                body: {
                    rejectionReason: "Requirements not met."
                }
            };

            await expectError(
                rejectRenewalController,
                req,
                "rejectRenewalService"
            );
        });
    });

    // ----------------------------------------
    // CANCEL RENEWAL
    // ----------------------------------------

    describe("cancelRenewalController", () => {

        it("should successfully cancel a renewal", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                },
                user: {
                    id: STUDENT_ID
                }
            };

            await expectSuccess(
                cancelRenewalController,
                req,
                "cancelRenewalService",
                [RENEWAL_ID, STUDENT_ID]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                },
                user: {
                    id: STUDENT_ID
                }
            };

            await expectError(
                cancelRenewalController,
                req,
                "cancelRenewalService"
            );
        });
    });

    // ----------------------------------------
    // DELETE RENEWAL
    // ----------------------------------------

    describe("deleteRenewalController", () => {

        it("should successfully delete a renewal", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                }
            };

            await expectSuccess(
                deleteRenewalController,
                req,
                "deleteRenewalService",
                [RENEWAL_ID]
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {
                params: {
                    id: RENEWAL_ID
                }
            };

            await expectError(
                deleteRenewalController,
                req,
                "deleteRenewalService"
            );
        });
    });

    // ----------------------------------------
    // GET ACTIVE RENEWALS
    // ----------------------------------------

    describe("getActiveRenewalsController", () => {

        it("should successfully get active renewals", async () => {

            const req = {};

            await expectSuccess(
                getActiveRenewalsController,
                req,
                "getActiveRenewalsService",
                []
            );
        });

        it("should pass service errors to next()", async () => {

            const req = {};

            await expectError(
                getActiveRenewalsController,
                req,
                "getActiveRenewalsService"
            );
        });
    });

});
