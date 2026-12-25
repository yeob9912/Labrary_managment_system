
import {
    createFineRuleRepository,
    getFineRuleRepository,
    updateFineRuleRepository,
    createFineRepository,
    getAllFinesRepository,
    getFineByIdRepository,
    getStudentFinesRepository,
    updateFineRepository
} from "../repository/fine.repository.js";

import {
    getUserById,
    updateUserById
} from "../repository/userRepository.js";

// 1. Create Fine Rules
export const createFineRuleService = async () => {
    const existingRule = await getFineRuleRepository();

    if (existingRule) {
        throw new Error("Fine rules already exist. Update them instead.");
    }

    return await createFineRuleRepository({});
};

// 2. Update Fine Rules
export const updateFineRuleService = async (data) => {
    const existingRule = await getFineRuleRepository();

    if (!existingRule) {
        throw new Error("Fine rules do not exist. Create them first.");
    }

    return await updateFineRuleRepository(existingRule._id, data);
};

// 3. Calculate Fine
export const calculateFineService = async (
    borrow,
    fineType,
    reportDate
) => {
    const fineRule = await getFineRuleRepository();

    if (!fineRule) {
        throw new Error("Fine rules have not been configured.");
    }

    if (!borrow || !borrow.dueDate) {
        throw new Error("Borrowing record or due date is missing.");
    }

    const dueDate = new Date(borrow.dueDate);

    if (Number.isNaN(dueDate.getTime())) {
        throw new Error("Invalid borrowing due date.");
    }

    if (!["late", "lost", "damage"].includes(fineType)) {
        throw new Error("Invalid fine type.");
    }

    let calculationDate;

    if (fineType === "late") {
        calculationDate = new Date();
    } else {
        if (!reportDate) {
            throw new Error("Official report date is required for lost or damaged books.");
        }

        calculationDate = new Date(reportDate);
    }

    if (Number.isNaN(calculationDate.getTime())) {
        throw new Error("Invalid report date.");
    }

    let lateFee = 0;

    if (calculationDate > dueDate) {
        const overdueMilliseconds = calculationDate - dueDate;

        const overdueDays = Math.ceil(
            overdueMilliseconds / (1000 * 60 * 60 * 24)
        );

        lateFee = overdueDays * fineRule.lateFeePerDay;
    }

    switch (fineType) {
        case "late":
            return lateFee;

        case "lost":
            return fineRule.lostBookFee + lateFee;

        case "damage":
            return fineRule.damageFee + lateFee;

        default:
            throw new Error("Invalid fine type.");
    }
};

// 4. Create Fine
export const createFineService = async (
    borrow,
    fineType,
    reason,
    reportDate
) => {
    if (typeof reason !== "string" || !reason.trim()) {
        throw new Error("Fine reason is required.");
    }

    const amount = await calculateFineService(
        borrow,
        fineType,
        reportDate
    );

    if (amount <= 0) {
        throw new Error("Fine amount must be greater than zero.");
    }

    const fineData = {
        student: borrow.studentId,
        borrow: borrow._id,
        book: borrow.bookId,
        fineType,
        amount,
        reason
    };

    return await createFineRepository(fineData);
};

// 5. View All Fines (Admin)
export const getAllFinesService = async () => {
    return await getAllFinesRepository();
};

// 6. View Fine by ID
export const getFineByIdService = async (id) => {
    const fine = await getFineByIdRepository(id);

    if (!fine) {
        throw new Error("Fine not found.");
    }

    return fine;
};

// 7. View Student's Fines
export const getStudentFinesService = async (studentId) => {
    return await getStudentFinesRepository(studentId);
};

// 8. Block Student
export const blockStudentService = async (studentId) => {
    const existingStudent = await getUserById(studentId);

    if (!existingStudent) {
        throw new Error("Student does not exist.");
    }

    if (existingStudent.role !== "student") {
        throw new Error("This user is not a student.");
    }

    if (existingStudent.status !== "active") {
        throw new Error("Only active students can be blocked.");
    }

    return await updateUserById(
        existingStudent._id,
        { status: "blocked" }
    );
};

// 9. Unblock Student
export const unblockStudentService = async (studentId) => {
    const existingStudent = await getUserById(studentId);

    if (!existingStudent) {
        throw new Error("Student does not exist.");
    }

    if (existingStudent.role !== "student") {
        throw new Error("This user is not a student.");
    }

    if (existingStudent.status !== "blocked") {
        throw new Error("The student is not blocked.");
    }

    return await updateUserById(
        existingStudent._id,
        { status: "active" }
    );
};

// 10. Waive Fine
export const waiveFineService = async (id, data) => {
    const { adminId, waivedAmount, reason } = data;

    const existingFine = await getFineByIdRepository(id);

    if (!existingFine) {
        throw new Error("The fine does not exist.");
    }

    if (existingFine.status !== "unpaid") {
        throw new Error("The fine is not eligible for waiver.");
    }

    if (
        typeof waivedAmount !== "number" ||
        !Number.isFinite(waivedAmount) ||
        waivedAmount <= 0
    ) {
        throw new Error("The waive amount must be a valid positive number.");
    }

    if (typeof reason !== "string" || !reason.trim()) {
        throw new Error("Waiver reason is required.");
    }

    if (!adminId) {
        throw new Error("Admin ID is required.");
    }

    const remainingAmount =
        existingFine.amount - existingFine.waivedAmount;

    if (waivedAmount > remainingAmount) {
        throw new Error("The waive amount cannot exceed the remaining fine amount.");
    }

    const totalWaivedAmount =
        existingFine.waivedAmount + waivedAmount;

    const updateData = {
        waivedAmount: totalWaivedAmount,
        waiverReason: reason,
        waivedBy: adminId,
        waivedAt: new Date(),
        status: totalWaivedAmount >= existingFine.amount
            ? "waived"
            : "unpaid"
    };

    return await updateFineRepository(id, updateData);
};

// 11. Cancel Fine
export const cancelFineService = async (id, data) => {
    const { adminId, reason } = data;

    const existingFine = await getFineByIdRepository(id);

    if (!existingFine) {
        throw new Error("The fine does not exist.");
    }

    if (existingFine.status !== "unpaid") {
        throw new Error("The fine is not eligible for cancellation.");
    }

    if (typeof reason !== "string" || !reason.trim()) {
        throw new Error("Cancellation reason is required.");
    }

    if (!adminId) {
        throw new Error("Admin ID is required.");
    }

    const updateData = {
        cancelledReason: reason,
        cancelledBy: adminId,
        cancelledAt: new Date(),
        status: "cancelled"
    };

    return await updateFineRepository(id, updateData);
};

// 12. Fine Reports
export const getFineReportsService = async () => {
    const fines = await getAllFinesRepository();

    const totalFines = fines.length;

    const totalAmount = fines.reduce(
        (sum, fine) => sum + fine.amount,
        0
    );

    const unpaidFines = fines.filter(
        fine => fine.status === "unpaid"
    );

    const waivedFines = fines.filter(
        fine => fine.status === "waived"
    );

    const cancelledFines = fines.filter(
        fine => fine.status === "cancelled"
    );

    const paidFines = fines.filter(
        fine => fine.status === "paid"
    );

    return {
        totalFines,
        totalAmount,

        totalUnpaidFines: unpaidFines.length,
        totalUnpaidAmount: unpaidFines.reduce(
            (sum, fine) =>
                sum + (fine.amount - fine.waivedAmount),
            0
        ),

        totalPaidFines: paidFines.length,

        totalWaivedFines: waivedFines.length,
        totalWaivedAmount: waivedFines.reduce(
            (sum, fine) => sum + fine.waivedAmount,
            0
        ),

        totalCancelledFines: cancelledFines.length,

        lateFines: fines.filter(
            fine => fine.fineType === "late"
        ).length,

        lostFines: fines.filter(
            fine => fine.fineType === "lost"
        ).length,

        damageFines: fines.filter(
            fine => fine.fineType === "damage"
        ).length
    };
};
