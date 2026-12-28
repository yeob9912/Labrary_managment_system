import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mockModule } from "./helpers/mockModule.js";

// Store mock responses and calls
let calls = {};
let behavior = {};

const defaults = {
    createPaymentMethodRepository: null,
    getPaymentMethodsRepository: [],
    updatePaymentMethodRepository: null,
    createPaymentSubmissionRepository: null,
    getPaymentSubmissionsRepository: [],
    getPaymentSubmissionByIdRepository: null,
    updatePaymentSubmissionRepository: null,
    getPaymentRecordsRepository: [],
    getFineByIdRepository: null,
    updateFineRepository: null
};

const runRepository = async (name, ...args) => {
    calls[name] = args;

    if (behavior[name]) {
        return await behavior[name](...args);
    }

    return defaults[name];
};

// Mock Payment Repository
mockModule("../repository/paymentRepostory.js", import.meta.url, {
    exports: {
        createPaymentMethodRepository: (...args) =>
            runRepository("createPaymentMethodRepository", ...args),

        getPaymentMethodsRepository: (...args) =>
            runRepository("getPaymentMethodsRepository", ...args),

        updatePaymentMethodRepository: (...args) =>
            runRepository("updatePaymentMethodRepository", ...args),

        createPaymentSubmissionRepository: (...args) =>
            runRepository("createPaymentSubmissionRepository", ...args),

        getPaymentSubmissionsRepository: (...args) =>
            runRepository("getPaymentSubmissionsRepository", ...args),

        getPaymentSubmissionByIdRepository: (...args) =>
            runRepository("getPaymentSubmissionByIdRepository", ...args),

        updatePaymentSubmissionRepository: (...args) =>
            runRepository("updatePaymentSubmissionRepository", ...args),

        getPaymentRecordsRepository: (...args) =>
            runRepository("getPaymentRecordsRepository", ...args)
    }
});

// Mock Fine Repository
// Change this path if your service imports Fine Repository from another location.
mockModule("../repository/fine.repository.js", import.meta.url, {
    exports: {
        getFineByIdRepository: (...args) =>
            runRepository("getFineByIdRepository", ...args),

        updateFineRepository: (...args) =>
            runRepository("updateFineRepository", ...args)
    }
});

// Import service after mocking its repositories
const {
    createPaymentMethodService,
    getPaymentMethodsService,
    updatePaymentMethodService,
    createPaymentSubmissionService,
    getPaymentSubmissionsService,
    getPaymentSubmissionByIdService,
    reviewPaymentSubmissionService,
    getPaymentRecordsService,
    getPaymentReportsService
} = await import("../service/paymentService.js");

beforeEach(() => {
    calls = {};
    behavior = {};
});


// =====================================================
// 1. CREATE PAYMENT METHOD
// =====================================================

test("1. should create a payment method", async () => {
    const data = {
        methodName: "Telebirr",
        accountNumber: "0912345678",
        accountHolderName: "University Library",
        createdBy: "admin1"
    };

    const expected = { _id: "method1", ...data };

    behavior.createPaymentMethodRepository = async () => expected;

    const result = await createPaymentMethodService(data);

    assert.deepEqual(result, expected);
    assert.deepEqual(
        calls.createPaymentMethodRepository,
        [data]
    );
});


// =====================================================
// 2. GET PAYMENT METHODS
// =====================================================

test("2. should get payment methods using the supplied filter", async () => {
    const filter = { isActive: true };

    const expected = [
        { _id: "method1", methodName: "Telebirr" },
        { _id: "method2", methodName: "CBE" }
    ];

    behavior.getPaymentMethodsRepository = async () => expected;

    const result = await getPaymentMethodsService(filter);

    assert.deepEqual(result, expected);
    assert.deepEqual(
        calls.getPaymentMethodsRepository,
        [filter]
    );
});


// =====================================================
// 3. UPDATE PAYMENT METHOD
// =====================================================

test("3. should update a payment method", async () => {
    const id = "method1";

    const data = {
        accountNumber: "0911111111",
        updatedBy: "admin1"
    };

    const expected = {
        _id: id,
        methodName: "Telebirr",
        ...data
    };

    behavior.updatePaymentMethodRepository = async () => expected;

    const result = await updatePaymentMethodService(id, data);

    assert.deepEqual(result, expected);
    assert.deepEqual(
        calls.updatePaymentMethodRepository,
        [id, data]
    );
});


// =====================================================
// 4. CREATE PAYMENT SUBMISSION
// =====================================================

test("4. should create a payment submission for a valid fine", async () => {
    const data = {
        fine: "fine1",
        student: "student1",
        paymentMethod: "method1",
        submittedAmount: 50,
        paymentProof: "https://example.com/proof.png"
    };

    const fine = {
        _id: "fine1",
        student: "student1",
        amount: 100,
        waivedAmount: 0,
        status: "unpaid"
    };

    const expected = {
        _id: "submission1",
        ...data,
        status: "pending"
    };

    behavior.getFineByIdRepository = async () => fine;

    behavior.getPaymentMethodsRepository = async () => [
        { _id: "method1", isActive: true }
    ];

    behavior.getPaymentRecordsRepository = async () => [];

    behavior.createPaymentSubmissionRepository =
        async () => expected;

    const result = await createPaymentSubmissionService(data);

    assert.deepEqual(result, expected);
    assert.deepEqual(
        calls.createPaymentSubmissionRepository,
        [data]
    );
});

test("4. should reject submission when the fine does not exist", async () => {
    behavior.getFineByIdRepository = async () => null;

    await assert.rejects(
        createPaymentSubmissionService({
            fine: "fine1",
            student: "student1",
            paymentMethod: "method1",
            submittedAmount: 50,
            paymentProof: "proof.png"
        }),
        { message: "Fine not found." }
    );
});

test("4. should reject submission when the student does not own the fine", async () => {
    behavior.getFineByIdRepository = async () => ({
        _id: "fine1",
        student: "student2",
        amount: 100,
        waivedAmount: 0,
        status: "unpaid"
    });

    await assert.rejects(
        createPaymentSubmissionService({
            fine: "fine1",
            student: "student1",
            paymentMethod: "method1",
            submittedAmount: 50,
            paymentProof: "proof.png"
        }),
        { message: "You are not authorized to pay this fine." }
    );
});

test("4. should reject submission when the payment method is inactive or missing", async () => {
    behavior.getFineByIdRepository = async () => ({
        _id: "fine1",
        student: "student1",
        amount: 100,
        waivedAmount: 0,
        status: "unpaid"
    });

    behavior.getPaymentMethodsRepository = async () => [];

    await assert.rejects(
        createPaymentSubmissionService({
            fine: "fine1",
            student: "student1",
            paymentMethod: "method1",
            submittedAmount: 50,
            paymentProof: "proof.png"
        }),
        {
            message: "Payment method does not exist or is inactive."
        }
    );
});

test("4. should reject a submission exceeding the outstanding balance", async () => {
    behavior.getFineByIdRepository = async () => ({
        _id: "fine1",
        student: "student1",
        amount: 100,
        waivedAmount: 0,
        status: "unpaid"
    });

    behavior.getPaymentMethodsRepository = async () => [
        { _id: "method1", isActive: true }
    ];

    behavior.getPaymentRecordsRepository = async () => [];

    await assert.rejects(
        createPaymentSubmissionService({
            fine: "fine1",
            student: "student1",
            paymentMethod: "method1",
            submittedAmount: 150,
            paymentProof: "proof.png"
        }),
        {
            message: "Submitted amount exceeds the outstanding balance."
        }
    );
});


// =====================================================
// 5. GET PAYMENT SUBMISSIONS
// =====================================================

test("5. should get payment submissions using the supplied filter", async () => {
    const filter = { student: "student1" };

    const expected = [
        { _id: "submission1", status: "pending" },
        { _id: "submission2", status: "approved" }
    ];

    behavior.getPaymentSubmissionsRepository =
        async () => expected;

    const result = await getPaymentSubmissionsService(filter);

    assert.deepEqual(result, expected);
    assert.deepEqual(
        calls.getPaymentSubmissionsRepository,
        [filter]
    );
});


// =====================================================
// 6. GET PAYMENT SUBMISSION BY ID
// =====================================================

test("6. should get a payment submission by ID", async () => {
    const expected = {
        _id: "submission1",
        status: "pending"
    };

    behavior.getPaymentSubmissionByIdRepository =
        async () => expected;

    const result =
        await getPaymentSubmissionByIdService("submission1");

    assert.deepEqual(result, expected);
});

test("6. should throw an error when the submission does not exist", async () => {
    behavior.getPaymentSubmissionByIdRepository =
        async () => null;

    await assert.rejects(
        getPaymentSubmissionByIdService("wrongId"),
        { message: "Payment submission not found." }
    );
});


// =====================================================
// 7. REVIEW PAYMENT SUBMISSION
// =====================================================

test("7. should reject a payment submission with a reason", async () => {
    const submission = {
        _id: "submission1",
        fine: "fine1",
        status: "pending"
    };

    const expected = {
        ...submission,
        status: "rejected",
        reviewedBy: "admin1",
        rejectionReason: "Invalid payment proof"
    };

    behavior.getPaymentSubmissionByIdRepository =
        async () => submission;

    behavior.updatePaymentSubmissionRepository =
        async () => expected;

    const result = await reviewPaymentSubmissionService(
        "submission1",
        {
            status: "rejected",
            adminId: "admin1",
            rejectionReason: "Invalid payment proof"
        }
    );

    assert.equal(result.status, "rejected");
    assert.equal(result.rejectionReason, "Invalid payment proof");
});

test("7. should approve a partial payment and update the fine status", async () => {
    const submission = {
        _id: "submission1",
        fine: "fine1",
        status: "pending"
    };

    const fine = {
        _id: "fine1",
        amount: 100,
        waivedAmount: 0
    };

    behavior.getPaymentSubmissionByIdRepository =
        async () => submission;

    behavior.getFineByIdRepository =
        async () => fine;

    behavior.getPaymentRecordsRepository =
        async () => [];

    behavior.updatePaymentSubmissionRepository =
        async (id, data) => ({
            ...submission,
            ...data
        });

    behavior.updateFineRepository =
        async (id, data) => ({
            ...fine,
            ...data
        });

    const result = await reviewPaymentSubmissionService(
        "submission1",
        {
            status: "approved",
            adminId: "admin1",
            verifiedAmount: 40
        }
    );

    assert.equal(result.submission.status, "approved");
    assert.equal(result.fineStatus, "partially_paid");
    assert.equal(result.outstandingBalance, 60);

    assert.deepEqual(
        calls.updateFineRepository,
        ["fine1", { status: "partially_paid" }]
    );
});

test("7. should mark the fine as paid when the full balance is verified", async () => {
    const submission = {
        _id: "submission1",
        fine: "fine1",
        status: "pending"
    };

    const fine = {
        _id: "fine1",
        amount: 100,
        waivedAmount: 0
    };

    behavior.getPaymentSubmissionByIdRepository =
        async () => submission;

    behavior.getFineByIdRepository =
        async () => fine;

    behavior.getPaymentRecordsRepository =
        async () => [];

    behavior.updatePaymentSubmissionRepository =
        async (id, data) => ({
            ...submission,
            ...data
        });

    behavior.updateFineRepository =
        async (id, data) => ({
            ...fine,
            ...data
        });

    const result = await reviewPaymentSubmissionService(
        "submission1",
        {
            status: "approved",
            adminId: "admin1",
            verifiedAmount: 100
        }
    );

    assert.equal(result.fineStatus, "paid");
    assert.equal(result.outstandingBalance, 0);
});

test("7. should reject approval when verified amount exceeds outstanding balance", async () => {
    behavior.getPaymentSubmissionByIdRepository =
        async () => ({
            _id: "submission1",
            fine: "fine1",
            status: "pending"
        });

    behavior.getFineByIdRepository =
        async () => ({
            _id: "fine1",
            amount: 100,
            waivedAmount: 0
        });

    behavior.getPaymentRecordsRepository =
        async () => [];

    await assert.rejects(
        reviewPaymentSubmissionService("submission1", {
            status: "approved",
            adminId: "admin1",
            verifiedAmount: 150
        }),
        {
            message: "Verified amount exceeds the outstanding balance."
        }
    );
});

test("7. should reject a submission that has already been reviewed", async () => {
    behavior.getPaymentSubmissionByIdRepository =
        async () => ({
            _id: "submission1",
            status: "approved"
        });

    await assert.rejects(
        reviewPaymentSubmissionService("submission1", {
            status: "rejected",
            adminId: "admin1",
            rejectionReason: "Invalid proof"
        }),
        {
            message: "This submission has already been reviewed."
        }
    );
});


// =====================================================
// 8. GET PAYMENT RECORDS
// =====================================================

test("8. should get approved payment records using the supplied filter", async () => {
    const filter = { student: "student1" };

    const expected = [
        {
            _id: "payment1",
            status: "approved",
            verifiedAmount: 50
        }
    ];

    behavior.getPaymentRecordsRepository =
        async () => expected;

    const result = await getPaymentRecordsService(filter);

    assert.deepEqual(result, expected);
    assert.deepEqual(
        calls.getPaymentRecordsRepository,
        [filter]
    );
});


// =====================================================
// 9. GET PAYMENT REPORTS
// =====================================================

test("9. should calculate payment reports correctly", async () => {
    const records = [
        { verifiedAmount: 50 },
        { verifiedAmount: 30 },
        { verifiedAmount: 20 }
    ];

    behavior.getPaymentRecordsRepository =
        async () => records;

    const result = await getPaymentReportsService();

    assert.deepEqual(result, {
        totalPayments: 3,
        totalCollectedAmount: 100
    });
});

test("9. should return zero totals when there are no approved payments", async () => {
    behavior.getPaymentRecordsRepository =
        async () => [];

    const result = await getPaymentReportsService();

    assert.deepEqual(result, {
        totalPayments: 0,
        totalCollectedAmount: 0
    });
});