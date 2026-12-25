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
    getBorrowByIdService,
    getBorrowsByStudentIdService,
    getActiveBorrowsByStudentService
} from "../service/borrowService.js";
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
    reportDate = new Date()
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

    const calculationDate =
        fineType === "late" ? new Date() : new Date(reportDate);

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