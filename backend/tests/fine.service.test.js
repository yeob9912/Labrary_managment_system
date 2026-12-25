
import { describe, test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mockModule } from "./helpers/mockModule.js";

// --------------------------------------------------
// 1. Mock repository functions
// --------------------------------------------------

let fineRule;
let createdFine;
let updatedFine;
let allFines;
let existingFine;
let existingStudent;
let updatedStudent;

const calls = {};

const fineRepositoryMocks = {
    createFineRuleRepository: async (data) => {
        calls.createFineRule = data;

        fineRule = {
            _id: "rule123",
            lateFeePerDay: 5,
            lostBookFee: 100,
            damageFee: 100,
            ...data
        };

        return fineRule;
    },

    getFineRuleRepository: async () => fineRule,

    updateFineRuleRepository: async (id, data) => {
        calls.updateFineRule = { id, data };
        return { ...fineRule, ...data };
    },

    createFineRepository: async (data) => {
        calls.createFine = data;
        return createdFine;
    },

    getAllFinesRepository: async () => allFines,

    getFineByIdRepository: async (id) => {
        calls.getFineById = id;
        return existingFine;
    },

    getStudentFinesRepository: async (studentId) => {
        calls.getStudentFines = studentId;
        return allFines;
    },

    updateFineRepository: async (id, data) => {
        calls.updateFine = { id, data };
        return updatedFine;
    }
};

const userRepositoryMocks = {
    getUserById: async (id) => {
        calls.getUserById = id;
        return existingStudent;
    },

    updateUserById: async (id, data) => {
        calls.updateUser = { id, data };
        return updatedStudent;
    }
};

mockModule("../repository/fine.repository.js", import.meta.url, {
    exports: fineRepositoryMocks
});

mockModule("../repository/userRepository.js", import.meta.url, {
    exports: userRepositoryMocks
});

// Import service AFTER mocking repositories
const {
    createFineRuleService,
    updateFineRuleService,
    calculateFineService,
    createFineService,
    getAllFinesService,
    getFineByIdService,
    getStudentFinesService,
    blockStudentService,
    unblockStudentService,
    waiveFineService,
    cancelFineService,
    getFineReportsService
} = await import("../service/fine.service.js");

// --------------------------------------------------
// 2. Test data
// --------------------------------------------------

const sampleBorrow = {
    _id: "borrow123",
    studentId: "student123",
    bookId: "book123",
    dueDate: "2026-12-30T00:00:00.000Z"
};

const sampleFine = {
    _id: "fine123",
    student: "student123",
    borrow: "borrow123",
    book: "book123",
    fineType: "late",
    amount: 100,
    reason: "Late book return",
    waivedAmount: 0,
    status: "unpaid"
};

const sampleStudent = {
    _id: "student123",
    role: "student",
    status: "active"
};

// --------------------------------------------------
// 3. Reset data before every test
// --------------------------------------------------

beforeEach(() => {
    fineRule = {
        _id: "rule123",
        lateFeePerDay: 5,
        lostBookFee: 100,
        damageFee: 100
    };

    createdFine = { ...sampleFine };
    updatedFine = { ...sampleFine };
    allFines = [];
    existingFine = { ...sampleFine };
    existingStudent = { ...sampleStudent };
    updatedStudent = { ...sampleStudent };

    for (const key of Object.keys(calls)) {
        delete calls[key];
    }
});

// ==================================================
// 4. CREATE FINE RULE SERVICE
// ==================================================

describe("createFineRuleService", () => {

    test("should create fine rules when they do not exist", async () => {
        fineRule = null;

        const result = await createFineRuleService();

        assert.ok(result);
        assert.equal(result._id, "rule123");
        assert.deepEqual(calls.createFineRule, {});
    });

    test("should throw an error if fine rules already exist", async () => {
        await assert.rejects(
            createFineRuleService(),
            /Fine rules already exist/
        );
    });
});

// ==================================================
// 5. UPDATE FINE RULE SERVICE
// ==================================================

describe("updateFineRuleService", () => {

    test("should update existing fine rules", async () => {
        const data = {
            lateFeePerDay: 10
        };

        const result = await updateFineRuleService(data);

        assert.equal(result.lateFeePerDay, 10);
        assert.equal(calls.updateFineRule.id, "rule123");
        assert.deepEqual(calls.updateFineRule.data, data);
    });

    test("should throw an error if fine rules do not exist", async () => {
        fineRule = null;

        await assert.rejects(
            updateFineRuleService({ lateFeePerDay: 10 }),
            /Fine rules do not exist/
        );
    });
});

// ==================================================
// 6. CALCULATE FINE SERVICE
// ==================================================

describe("calculateFineService", () => {

    test("should calculate late fine as zero before due date", async () => {
        const borrow = {
            ...sampleBorrow,
            dueDate: new Date(Date.now() + 86400000)
        };

        const result = await calculateFineService(borrow, "late");

        assert.equal(result, 0);
    });

    test("should calculate late fine after due date", async () => {
        const borrow = {
            ...sampleBorrow,
            dueDate: "2026-12-20T00:00:00.000Z"
        };

        const result = await calculateFineService(borrow, "late");

        assert.ok(result > 0);
        assert.equal(result % 5, 0);
    });

    test("should calculate lost book fine with late fee", async () => {
        const borrow = {
            ...sampleBorrow,
            dueDate: "2026-12-23T00:00:00.000Z"
        };

        const result = await calculateFineService(
            borrow,
            "lost",
            "2026-12-25T00:00:00.000Z"
        );

        assert.equal(result, 110);
    });

    test("should calculate damage fine with late fee", async () => {
        const borrow = {
            ...sampleBorrow,
            dueDate: "2026-12-23T00:00:00.000Z"
        };

        const result = await calculateFineService(
            borrow,
            "damage",
            "2026-12-25T00:00:00.000Z"
        );

        assert.equal(result, 110);
    });

    test("should throw an error if fine rules do not exist", async () => {
        fineRule = null;

        await assert.rejects(
            calculateFineService(sampleBorrow, "late"),
            /Fine rules have not been configured/
        );
    });

    test("should throw an error if borrowing record is missing", async () => {
        await assert.rejects(
            calculateFineService(null, "late"),
            /Borrowing record or due date is missing/
        );
    });

    test("should throw an error for invalid fine type", async () => {
        await assert.rejects(
            calculateFineService(sampleBorrow, "other"),
            /Invalid fine type/
        );
    });

    test("should require report date for lost books", async () => {
        await assert.rejects(
            calculateFineService(sampleBorrow, "lost"),
            /Official report date is required/
        );
    });

    test("should reject invalid report date", async () => {
        await assert.rejects(
            calculateFineService(sampleBorrow, "damage", "invalid-date"),
            /Invalid report date/
        );
    });
});

// ==================================================
// 7. CREATE FINE SERVICE
// ==================================================

describe("createFineService", () => {

    test("should create a lost book fine successfully", async () => {
        const result = await createFineService(
            sampleBorrow,
            "lost",
            "Book reported lost",
            "2026-12-25T00:00:00.000Z"
        );

        assert.ok(result);

        assert.deepEqual(calls.createFine, {
            student: "student123",
            borrow: "borrow123",
            book: "book123",
            fineType: "lost",
            amount: 100,
            reason: "Book reported lost"
        });
    });

    test("should throw an error if reason is missing", async () => {
        await assert.rejects(
            createFineService(sampleBorrow, "lost", ""),
            /Fine reason is required/
        );
    });

    test("should throw an error if calculated fine is zero", async () => {
        await assert.rejects(
            createFineService(
                sampleBorrow,
                "late",
                "Late return"
            ),
            /Fine amount must be greater than zero/
        );
    });
});

// ==================================================
// 8. GET ALL FINES SERVICE
// ==================================================

describe("getAllFinesService", () => {

    test("should return all fines", async () => {
        allFines = [
            { ...sampleFine },
            { ...sampleFine, _id: "fine456" }
        ];

        const result = await getAllFinesService();

        assert.equal(result.length, 2);
    });

    test("should return an empty array when no fines exist", async () => {
        allFines = [];

        const result = await getAllFinesService();

        assert.deepEqual(result, []);
    });
});

// ==================================================
// 9. GET FINE BY ID SERVICE
// ==================================================

describe("getFineByIdService", () => {

    test("should return a fine by ID", async () => {
        const result = await getFineByIdService("fine123");

        assert.equal(result._id, "fine123");
        assert.equal(calls.getFineById, "fine123");
    });

    test("should throw an error if fine does not exist", async () => {
        existingFine = null;

        await assert.rejects(
            getFineByIdService("wrongID"),
            /Fine not found/
        );
    });
});

// ==================================================
// 10. GET STUDENT FINES SERVICE
// ==================================================

describe("getStudentFinesService", () => {

    test("should return fines belonging to a student", async () => {
        allFines = [sampleFine];

        const result = await getStudentFinesService("student123");

        assert.equal(result.length, 1);
        assert.equal(calls.getStudentFines, "student123");
    });
});

// ==================================================
// 11. BLOCK STUDENT SERVICE
// ==================================================

describe("blockStudentService", () => {

    test("should block an active student", async () => {
        updatedStudent = {
            ...sampleStudent,
            status: "blocked"
        };

        const result = await blockStudentService("student123");

        assert.equal(result.status, "blocked");
        assert.deepEqual(calls.updateUser.data, {
            status: "blocked"
        });
    });

    test("should throw an error if student does not exist", async () => {
        existingStudent = null;

        await assert.rejects(
            blockStudentService("student123"),
            /Student does not exist/
        );
    });

    test("should reject blocking a non-student user", async () => {
        existingStudent = {
            ...sampleStudent,
            role: "admin"
        };

        await assert.rejects(
            blockStudentService("student123"),
            /This user is not a student/
        );
    });

    test("should reject blocking a student who is not active", async () => {
        existingStudent.status = "blocked";

        await assert.rejects(
            blockStudentService("student123"),
            /Only active students can be blocked/
        );
    });
});

// ==================================================
// 12. UNBLOCK STUDENT SERVICE
// ==================================================

describe("unblockStudentService", () => {

    test("should unblock a blocked student", async () => {
        existingStudent.status = "blocked";
        updatedStudent.status = "active";

        const result = await unblockStudentService("student123");

        assert.equal(result.status, "active");
        assert.deepEqual(calls.updateUser.data, {
            status: "active"
        });
    });

    test("should throw an error if student does not exist", async () => {
        existingStudent = null;

        await assert.rejects(
            unblockStudentService("student123"),
            /Student does not exist/
        );
    });

    test("should reject unblocking a non-student user", async () => {
        existingStudent.role = "admin";

        await assert.rejects(
            unblockStudentService("student123"),
            /This user is not a student/
        );
    });

    test("should reject unblocking a student who is not blocked", async () => {
        await assert.rejects(
            unblockStudentService("student123"),
            /The student is not blocked/
        );
    });
});

// ==================================================
// 13. WAIVE FINE SERVICE
// ==================================================

describe("waiveFineService", () => {

    test("should partially waive a fine", async () => {
        existingFine.waivedAmount = 20;

        updatedFine = {
            ...existingFine,
            waivedAmount: 50,
            status: "unpaid"
        };

        const result = await waiveFineService("fine123", {
            adminId: "admin123",
            waivedAmount: 30,
            reason: "Partial waiver"
        });

        assert.equal(result.waivedAmount, 50);
        assert.equal(result.status, "unpaid");

        assert.equal(calls.updateFine.data.waivedAmount, 50);
        assert.equal(calls.updateFine.data.waivedBy, "admin123");
    });

    test("should fully waive a fine", async () => {
        updatedFine = {
            ...existingFine,
            waivedAmount: 100,
            status: "waived"
        };

        await waiveFineService("fine123", {
            adminId: "admin123",
            waivedAmount: 100,
            reason: "Full waiver"
        });

        assert.equal(calls.updateFine.data.status, "waived");
        assert.equal(calls.updateFine.data.waivedAmount, 100);
    });

    test("should throw an error if fine does not exist", async () => {
        existingFine = null;

        await assert.rejects(
            waiveFineService("fine123", {
                adminId: "admin123",
                waivedAmount: 50,
                reason: "Test"
            }),
            /The fine does not exist/
        );
    });

    test("should reject waiving a paid fine", async () => {
        existingFine.status = "paid";

        await assert.rejects(
            waiveFineService("fine123", {
                adminId: "admin123",
                waivedAmount: 50,
                reason: "Test"
            }),
            /not eligible for waiver/
        );
    });

    test("should reject zero waiver amount", async () => {
        await assert.rejects(
            waiveFineService("fine123", {
                adminId: "admin123",
                waivedAmount: 0,
                reason: "Test"
            }),
            /valid positive number/
        );
    });

    test("should reject an amount exceeding the remaining fine", async () => {
        existingFine.waivedAmount = 80;

        await assert.rejects(
            waiveFineService("fine123", {
                adminId: "admin123",
                waivedAmount: 30,
                reason: "Test"
            }),
            /cannot exceed the remaining fine amount/
        );
    });

    test("should reject missing waiver reason", async () => {
        await assert.rejects(
            waiveFineService("fine123", {
                adminId: "admin123",
                waivedAmount: 20,
                reason: ""
            }),
            /Waiver reason is required/
        );
    });

    test("should reject missing admin ID", async () => {
        await assert.rejects(
            waiveFineService("fine123", {
                waivedAmount: 20,
                reason: "Test"
            }),
            /Admin ID is required/
        );
    });
});

// ==================================================
// 14. CANCEL FINE SERVICE
// ==================================================

describe("cancelFineService", () => {

    test("should cancel an unpaid fine", async () => {
        updatedFine = {
            ...existingFine,
            status: "cancelled"
        };

        const result = await cancelFineService("fine123", {
            adminId: "admin123",
            reason: "Incorrect fine"
        });

        assert.equal(result.status, "cancelled");

        assert.equal(
            calls.updateFine.data.cancelledReason,
            "Incorrect fine"
        );

        assert.equal(
            calls.updateFine.data.cancelledBy,
            "admin123"
        );

        assert.equal(
            calls.updateFine.data.status,
            "cancelled"
        );
    });

    test("should throw an error if fine does not exist", async () => {
        existingFine = null;

        await assert.rejects(
            cancelFineService("fine123", {
                adminId: "admin123",
                reason: "Incorrect fine"
            }),
            /The fine does not exist/
        );
    });

    test("should reject cancelling a paid fine", async () => {
        existingFine.status = "paid";

        await assert.rejects(
            cancelFineService("fine123", {
                adminId: "admin123",
                reason: "Incorrect fine"
            }),
            /not eligible for cancellation/
        );
    });

    test("should reject missing cancellation reason", async () => {
        await assert.rejects(
            cancelFineService("fine123", {
                adminId: "admin123",
                reason: ""
            }),
            /Cancellation reason is required/
        );
    });

    test("should reject missing admin ID", async () => {
        await assert.rejects(
            cancelFineService("fine123", {
                reason: "Incorrect fine"
            }),
            /Admin ID is required/
        );
    });
});

// ==================================================
// 15. GET FINE REPORTS SERVICE
// ==================================================

describe("getFineReportsService", () => {

    test("should calculate fine reports correctly", async () => {
        allFines = [
            {
                ...sampleFine,
                amount: 100,
                waivedAmount: 0,
                status: "unpaid",
                fineType: "late"
            },
            {
                ...sampleFine,
                _id: "fine2",
                amount: 100,
                waivedAmount: 0,
                status: "paid",
                fineType: "lost"
            },
            {
                ...sampleFine,
                _id: "fine3",
                amount: 100,
                waivedAmount: 100,
                status: "waived",
                fineType: "damage"
            },
            {
                ...sampleFine,
                _id: "fine4",
                amount: 50,
                waivedAmount: 0,
                status: "cancelled",
                fineType: "late"
            }
        ];

        const result = await getFineReportsService();

        assert.equal(result.totalFines, 4);
        assert.equal(result.totalAmount, 350);

        assert.equal(result.totalUnpaidFines, 1);
        assert.equal(result.totalUnpaidAmount, 100);

        assert.equal(result.totalPaidFines, 1);

        assert.equal(result.totalWaivedFines, 1);
        assert.equal(result.totalWaivedAmount, 100);

        assert.equal(result.totalCancelledFines, 1);

        assert.equal(result.lateFines, 2);
        assert.equal(result.lostFines, 1);
        assert.equal(result.damageFines, 1);
    });

    test("should return zero totals when there are no fines", async () => {
        allFines = [];

        const result = await getFineReportsService();

        assert.equal(result.totalFines, 0);
        assert.equal(result.totalAmount, 0);
        assert.equal(result.totalUnpaidFines, 0);
        assert.equal(result.totalPaidFines, 0);
        assert.equal(result.totalWaivedFines, 0);
        assert.equal(result.totalCancelledFines, 0);
    });
});
