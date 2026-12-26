
import {
    createPaymentMethodService,
    getPaymentMethodsService,
    updatePaymentMethodService,
    createPaymentSubmissionService,
    getPaymentSubmissionsService,
    getPaymentSubmissionByIdService,
    reviewPaymentSubmissionService,
    getPaymentRecordsService,
    getPaymentReportsService
} from "../service/payment.service.js";


// 1. Create Payment Method
export const createPaymentMethodController = async (req, res, next) => {
    try {
        const {
            methodName,
            accountNumber,
            accountHolderName
        } = req.body;

        const data = {
            methodName,
            accountNumber,
            accountHolderName,
            createdBy: req.user._id
        };

        const newPaymentMethod = await createPaymentMethodService(data);

        res.status(201).json({
            success: true,
            message: "Payment method created successfully.",
            data: newPaymentMethod
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get Payment Methods
export const getPaymentMethodsController = async (req, res, next) => {
    try {
        const { isActive } = req.query;

        let filter = {};

        if (req.user.role === "student") {
            filter = { isActive: true };
        }

        if (req.user.role === "admin" && isActive !== undefined) {
            filter = { isActive: isActive === "true" };
        }

        const paymentMethods = await getPaymentMethodsService(filter);

        res.status(200).json({
            success: true,
            message: "Payment methods retrieved successfully.",
            data: paymentMethods
        });

    } catch (error) {
        next(error);
    }
};


// 3. Update Payment Method
export const updatePaymentMethodController = async (req, res, next) => {
    try {
        const {
            methodName,
            accountNumber,
            accountHolderName,
            isActive
        } = req.body;

        const data = {};

        if (methodName !== undefined) {
            data.methodName = methodName;
        }

        if (accountNumber !== undefined) {
            data.accountNumber = accountNumber;
        }

        if (accountHolderName !== undefined) {
            data.accountHolderName = accountHolderName;
        }

        if (isActive !== undefined) {
            data.isActive = isActive;
        }

        data.updatedBy = req.user._id;

        const updatedPaymentMethod = await updatePaymentMethodService(
            req.params.id,
            data
        );

        if (!updatedPaymentMethod) {
            throw new Error("Payment method not found.");
        }

        res.status(200).json({
            success: true,
            message: "Payment method updated successfully.",
            data: updatedPaymentMethod
        });

    } catch (error) {
        next(error);
    }
};


// 4. Create Payment Submission
export const createPaymentSubmissionController = async (req, res, next) => {
    try {
        const {
            fine,
            paymentMethod,
            submittedAmount,
            paymentProof
        } = req.body;

        const data = {
            fine,
            student: req.user._id,
            paymentMethod,
            submittedAmount,
            paymentProof
        };

        const newSubmission = await createPaymentSubmissionService(data);

        res.status(201).json({
            success: true,
            message: "Payment proof submitted successfully.",
            data: newSubmission
        });

    } catch (error) {
        next(error);
    }
};


// 5. Get Payment Submissions
export const getPaymentSubmissionsController = async (req, res, next) => {
    try {
        const { student, fine, status } = req.query;

        let filter = {};

        if (req.user.role === "student") {
            filter = { student: req.user._id };
        } else {
            if (student) {
                filter.student = student;
            }

            if (fine) {
                filter.fine = fine;
            }

            if (status) {
                filter.status = status;
            }
        }

        const submissions = await getPaymentSubmissionsService(filter);

        res.status(200).json({
            success: true,
            message: "Payment submissions retrieved successfully.",
            data: submissions
        });

    } catch (error) {
        next(error);
    }
};


// 6. Get Payment Submission by ID
export const getPaymentSubmissionByIdController = async (req, res, next) => {
    try {
        const { id } = req.params;

        const submission = await getPaymentSubmissionByIdService(id);

        if (req.user.role === "student") {
            if (submission.student.toString() !== req.user._id.toString()) {
                throw new Error(
                    "You are not authorized to view this submission."
                );
            }
        }

        res.status(200).json({
            success: true,
            message: "Payment submission retrieved successfully.",
            data: submission
        });

    } catch (error) {
        next(error);
    }
};


// 7. Review Payment Submission (Approve / Reject)
export const reviewPaymentSubmissionController = async (req, res, next) => {
    try {
        const { id } = req.params;

        const {
            status,
            verifiedAmount,
            rejectionReason
        } = req.body;

        const data = {
            status,
            adminId: req.user._id
        };

        if (status === "approved") {
            data.verifiedAmount = verifiedAmount;
        }

        if (status === "rejected") {
            data.rejectionReason = rejectionReason;
        }

        const reviewedSubmission = await reviewPaymentSubmissionService(
            id,
            data
        );

        res.status(200).json({
            success: true,
            message: "Payment submission reviewed successfully.",
            data: reviewedSubmission
        });

    } catch (error) {
        next(error);
    }
};


// 8. Get Payment Records
export const getPaymentRecordsController = async (req, res, next) => {
    try {
        const { student, fine } = req.query;

        let filter = {};

        if (req.user.role === "student") {
            filter = { student: req.user._id };
        } else {
            if (student) {
                filter.student = student;
            }

            if (fine) {
                filter.fine = fine;
            }
        }

        const paymentRecords = await getPaymentRecordsService(filter);

        res.status(200).json({
            success: true,
            message: "Payment records retrieved successfully.",
            data: paymentRecords
        });

    } catch (error) {
        next(error);
    }
};


// 9. Get Payment Reports
export const getPaymentReportsController = async (req, res, next) => {
    try {
        const { student } = req.query;

        let filter = {};

        if (student) {
            filter.student = student;
        }

        const reports = await getPaymentReportsService(filter);

        res.status(200).json({
            success: true,
            message: "Payment reports retrieved successfully.",
            data: reports
        });

    } catch (error) {
        next(error);
    }
};
