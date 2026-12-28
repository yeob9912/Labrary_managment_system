
import Payment from "../model/paymentMethode.modle.js";
import Submission from "../model/paymentSubmission.model.js";

// 1. Create Payment Method
export const createPaymentMethodRepository = async (data) => {
    return await Payment.create(data);
};

// 2. Get Payment Methods
export const getPaymentMethodsRepository = async (filter = {}) => {
    return await Payment.find(filter);
};

// 3. Update Payment Method
export const updatePaymentMethodRepository = async (id, data) => {
    return await Payment.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true
    });
};

// 4. Create Payment Submission
export const createPaymentSubmissionRepository = async (data) => {
    return await Submission.create(data);
};

// 5. Get Payment Submissions
export const getPaymentSubmissionsRepository = async (filter = {}) => {
    return await Submission.find(filter);
};

// 6. Get Payment Submission by ID
export const getPaymentSubmissionByIdRepository = async (id) => {
    return await Submission.findById(id);
};

// 7. Update Payment Submission
export const updatePaymentSubmissionRepository = async (id, data) => {
    return await Submission.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true
    });
};

// 8. Get Approved Payment Records
export const getPaymentRecordsRepository = async (filter = {}) => {
    return await Submission.find({
        ...filter,
        status: "approved"
    });
};
