
import {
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
} from "../service/fine.service.js";

// 1. Create Fine Rules
export const createFineRuleController = async (req, res, next) => {
    try {
        const result = await createFineRuleService();

        return res.status(201).json({
            success: true,
            message: "Fine rules created successfully.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// 2. Update Fine Rules
export const updateFineRuleController = async (req, res, next) => {
    try {
        const result = await updateFineRuleService(req.body);

        return res.status(200).json({
            success: true,
            message: "Fine rules updated successfully.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// 3. Calculate Fine
export const calculateFineController = async (req, res, next) => {
    try {
        const { borrow, fineType, reportDate } = req.body;

        const result = await calculateFineService(
            borrow,
            fineType,
            reportDate
        );

        return res.status(200).json({
            success: true,
            message: "Fine calculated successfully.",
            data: {
                amount: result
            }
        });
    } catch (error) {
        next(error);
    }
};

// 4. Create Fine
export const createFineController = async (req, res, next) => {
    try {
        const { borrow, fineType, reason, reportDate } = req.body;

        const result = await createFineService(
            borrow,
            fineType,
            reason,
            reportDate
        );

        return res.status(201).json({
            success: true,
            message: "Fine created successfully.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// 5. Get All Fines
export const getAllFinesController = async (req, res, next) => {
    try {
        const result = await getAllFinesService();

        return res.status(200).json({
            success: true,
            message: "Fines retrieved successfully.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// 6. Get Fine By ID
export const getFineByIdController = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await getFineByIdService(id);

        return res.status(200).json({
            success: true,
            message: "Fine retrieved successfully.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// 7. Get Student Fines
export const getStudentFinesController = async (req, res, next) => {
    try {
        const studentId = req.user._id;

        const result = await getStudentFinesService(studentId);

        return res.status(200).json({
            success: true,
            message: "Student fines retrieved successfully.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// 8. Block Student
export const blockStudentController = async (req, res, next) => {
    try {
        const { studentId } = req.params;

        const result = await blockStudentService(studentId);

        return res.status(200).json({
            success: true,
            message: "Student blocked successfully.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// 9. Unblock Student
export const unblockStudentController = async (req, res, next) => {
    try {
        const { studentId } = req.params;

        const result = await unblockStudentService(studentId);

        return res.status(200).json({
            success: true,
            message: "Student unblocked successfully.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// 10. Waive Fine
export const waiveFineController = async (req, res, next) => {
    try {
        const { id } = req.params;

        const data = {
            adminId: req.user._id,
            waivedAmount: req.body.waivedAmount,
            reason: req.body.reason
        };

        const result = await waiveFineService(id, data);

        return res.status(200).json({
            success: true,
            message: "Fine waived successfully.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// 11. Cancel Fine
export const cancelFineController = async (req, res, next) => {
    try {
        const { id } = req.params;

        const data = {
            adminId: req.user._id,
            reason: req.body.reason
        };

        const result = await cancelFineService(id, data);

        return res.status(200).json({
            success: true,
            message: "Fine cancelled successfully.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// 12. Get Fine Reports
export const getFineReportsController = async (req, res, next) => {
    try {
        const result = await getFineReportsService();

        return res.status(200).json({
            success: true,
            message: "Fine reports retrieved successfully.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};
