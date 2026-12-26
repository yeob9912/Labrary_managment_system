import {
    createPaymentMethodRepository,
    getPaymentMethodsRepository,
    updatePaymentMethodRepository,
    createPaymentSubmissionRepository,
    getPaymentSubmissionsRepository,
    getPaymentSubmissionByIdRepository,
    updatePaymentSubmissionRepository,
    getPaymentRecordsRepository
} from "../repository/paymentRepostory.js";
import { getFineByIdRepository,
        updateFineRepository } from "../repository/fine.repository.js";

// 1. Create Payment Method
export const createPaymentMethodService = async (data) => {

    const createPayment = await createPaymentMethodRepository(data);

    return createPayment;
};

// 2. Get Payment Methods
export const getPaymentMethodsService = async (filter) => {
    const getPayment= await getPaymentMethodsRepository(filter);
    return getPayment;
};

// 3. Update Payment Method
export const updatePaymentMethodService = async (id, data) => {

    const updatedPayment= await updatePaymentMethodRepository(id,data);
    return updatedPayment;
};

// 4. Create Payment Submission
export const createPaymentSubmissionService = async (data) => {

    const {
        fine,
        student,
        paymentMethod,
        submittedAmount,
        paymentProof
    } = data;

    // 1. Check whether the fine exists
    const existingFine = await getFineByIdRepository(fine);

    if (!existingFine) {
        throw new Error("Fine not found.");
    }

    // 2. Check whether the student owns the fine
    if (existingFine.student.toString() !== student.toString()) {
        throw new Error("You are not authorized to pay this fine.");
    }

    // 3. Check whether the fine is eligible for payment
    if (!["unpaid", "partially_paid"].includes(existingFine.status)) {
        throw new Error("This fine is not eligible for payment.");
    }

    // 4. Check whether the payment method exists and is active
    const existingPaymentMethod = await getPaymentMethodsRepository({
        _id: paymentMethod,
        isActive: true
    });

    if (!existingPaymentMethod.length) {
        throw new Error("Payment method does not exist or is inactive.");
    }

    // 5. Validate submitted amount
    if (
        typeof submittedAmount !== "number" ||
        !Number.isFinite(submittedAmount) ||
        submittedAmount <= 0
    ) {
        throw new Error("Submitted amount must be a valid positive number.");
    }

    // 6. Check outstanding balance
    const approvedPayments = await getPaymentRecordsRepository({
        fine: fine
    });

    const totalPaid = approvedPayments.reduce(
        (sum, payment) => sum + payment.verifiedAmount,
        0
    );

    const outstandingBalance =
        existingFine.amount -
        existingFine.waivedAmount -
        totalPaid;

    if (outstandingBalance <= 0) {
        throw new Error("This fine has already been fully paid.");
    }

    if (submittedAmount > outstandingBalance) {
        throw new Error("Submitted amount exceeds the outstanding balance.");
    }

    // 7. Validate payment proof
    if (!paymentProof || typeof paymentProof !== "string") {
        throw new Error("Payment proof is required.");
    }

    // 8. Create payment submission
    const submissionData = {
        fine,
        student,
        paymentMethod,
        submittedAmount,
        paymentProof
    };

    return await createPaymentSubmissionRepository(submissionData);
};
// 5. Get Payment Submissions
export const getPaymentSubmissionsService = async (filter) => {

    const getSubmission= await getPaymentSubmissionsRepository(filter);

    return getSubmission;
};

// 6. Get Payment Submission by ID
export const getPaymentSubmissionByIdService = async (id) => {

    const existingSubmission =
        await getPaymentSubmissionByIdRepository(id);

    if (!existingSubmission) {
        throw new Error("Payment submission not found.");
    }

    return existingSubmission;
};

// 7. Review Payment Submission (Approve / Reject)
export const reviewPaymentSubmissionService = async (id, data) => {

    const { status, adminId, verifiedAmount, rejectionReason } = data;

    // 1. Check submission
    const existingSubmission =
        await getPaymentSubmissionByIdRepository(id);

    if (!existingSubmission) {
        throw new Error("Payment submission not found.");
    }

    if (existingSubmission.status !== "pending") {
        throw new Error("This submission has already been reviewed.");
    }

    // 2. Check admin ID
    if (!adminId) {
        throw new Error("Admin ID is required.");
    }

    // 3. Handle rejection
    if (status === "rejected") {

        if (!rejectionReason || !rejectionReason.trim()) {
            throw new Error("Rejection reason is required.");
        }

        return await updatePaymentSubmissionRepository(id, {
            status: "rejected",
            reviewedBy: adminId,
            reviewedAt: new Date(),
            rejectionReason
        });
    }

    // 4. Validate approval decision
    if (status !== "approved") {
        throw new Error("Invalid payment review decision.");
    }

    // 5. Validate verified amount
    if (
        typeof verifiedAmount !== "number" ||
        !Number.isFinite(verifiedAmount) ||
        verifiedAmount <= 0
    ) {
        throw new Error("Verified amount must be a valid positive number.");
    }

    // 6. Get the fine
    const existingFine = await getFineByIdRepository(
        existingSubmission.fine
    );

    if (!existingFine) {
        throw new Error("Fine not found.");
    }

    // 7. Get previous approved payments
    const approvedPayments = await getPaymentRecordsRepository({
        fine: existingSubmission.fine
    });

    const totalPaid = approvedPayments.reduce(
        (sum, payment) => sum + payment.verifiedAmount,
        0
    );

    // 8. Calculate outstanding balance
    const outstandingBalance =
        existingFine.amount -
        existingFine.waivedAmount -
        totalPaid;

    if (verifiedAmount > outstandingBalance) {
        throw new Error("Verified amount exceeds the outstanding balance.");
    }

    // 9. Approve submission
    const approvedSubmission =
        await updatePaymentSubmissionRepository(id, {
            status: "approved",
            verifiedAmount,
            reviewedBy: adminId,
            reviewedAt: new Date(),
            rejectionReason: null
        });

    if (!approvedSubmission) {
        throw new Error("Failed to approve payment submission.");
    }

    // 10. Update fine payment status
    const newTotalPaid = totalPaid + verifiedAmount;

    const newOutstandingBalance =
        existingFine.amount -
        existingFine.waivedAmount -
        newTotalPaid;

    const newFineStatus =
        newOutstandingBalance <= 0
            ? "paid"
            : "partially_paid";

    await updateFineRepository(existingFine._id, {
        status: newFineStatus
    });

    return {
        message: "Payment approved successfully.",
        submission: approvedSubmission,
        fineStatus: newFineStatus,
        outstandingBalance: newOutstandingBalance
    };
};

// 8. Get Payment Records
export const getPaymentRecordsService = async (filter) => {

    const paymentRecords =
        await getPaymentRecordsRepository(filter);

    return paymentRecords;
};

// 9. Get Payment Reports
export const getPaymentReportsService = async (filter = {}) => {

    const paymentRecords =
        await getPaymentRecordsRepository(filter);

    const totalPayments = paymentRecords.length;

    const totalCollectedAmount = paymentRecords.reduce(
        (sum, payment) => sum + payment.verifiedAmount,
        0
    );

    return {
        totalPayments,
        totalCollectedAmount
    };
};