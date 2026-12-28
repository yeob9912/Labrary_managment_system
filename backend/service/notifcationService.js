
import {
    createNotificationRepo,
    getMyNotificationsRepo,
    markAllNotificationsAsReadRepo,
    deleteNotificationRepo,
    clearAllNotificationsRepo
} from "../repository/notifcationRepostory.js";


// 1. Create Notification
export const createNotificationService = async (newNotification) => {

    const {
        sender,
        senderType,
        recipient,
        title,
        message
    } = newNotification;

    if (!recipient || !title || !message) {
        throw new Error("Recipient, title and message are required.");
    }

    if (senderType !== "user" && senderType !== "system") {
        throw new Error("Invalid sender type.");
    }

    if (senderType === "user" && !sender) {
        throw new Error("Sender is required for user notifications.");
    }

    if (senderType === "system" && sender) {
        throw new Error("System notifications cannot have a user sender.");
    }

    if (sender && recipient.toString() === sender.toString()) {
        throw new Error("You cannot send a notification to yourself.");
    }

    const notificationData = {
        sender: sender,
        senderType: senderType,
        recipient: recipient,
        title: title,
        message: message,
        isRead: false
    };

    return await createNotificationRepo(notificationData);
};


// 2. Get My Notifications
export const getMyNotificationsService = async (recipient) => {

    if (!recipient) {
        throw new Error("Authenticated user is required.");
    }

    return await getMyNotificationsRepo(recipient);
};


// 3. Mark All Notifications as Read
export const markAllNotificationsAsReadService = async (recipient) => {

    if (!recipient) {
        throw new Error("Authenticated user is required.");
    }

    return await markAllNotificationsAsReadRepo(recipient);
};


// 4. Delete One Notification
export const deleteNotificationService = async (id, recipient) => {

    if (!id || !recipient) {
        throw new Error("Notification ID and authenticated user are required.");
    }

    const deletedNotification = await deleteNotificationRepo(id, recipient);

    if (!deletedNotification) {
        throw new Error("Notification not found or you are not authorized to delete it.");
    }

    return deletedNotification;
};


// 5. Clear All Notifications
export const clearAllNotificationsService = async (recipient) => {

    if (!recipient) {
        throw new Error("Authenticated user is required.");
    }

    return await clearAllNotificationsRepo(recipient);
};
