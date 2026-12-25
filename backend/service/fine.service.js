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
export const createFineRuleService = async () => {
    const existingRule = await getFineRuleRepository();

    if (existingRule) {
        throw new Error("Fine rules already exist. Update them instead.");
    }

    const createFineRule = await createFineRuleRepository({});
    return createFineRule;
};

export const updateFineRuleService = async (data) => {
    const existingRule = await getFineRuleRepository();

    if (!existingRule) {
        throw new Error("Fine rules do not exist. Create them first.");
    }

    const updatedFineRule = await updateFineRuleRepository(
        existingRule._id,
        data
    );

    return updatedFineRule;
};


export const calculateFineService = async (borrow, fineType) => {
    const fineRule = await getFineRuleRepository();

    if (!fineRule) {
        throw new Error("Fine rules have not been configured.");
    }

    const currentDate = new Date();
    const dueDate = new Date(borrow.dueDate);

    let lateFee = 0;

    if (currentDate > dueDate) {
        const overdueMilliseconds = currentDate - dueDate;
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