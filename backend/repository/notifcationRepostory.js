
import notifcation from "../model/notification.model.js";

export const createNotificationRepo = async (data) => {
    return notifcation.create(data);
};



export const getMyNotificationsRepo = async (studentID) => {
    return notifcation.find({ recipient: studentID }).sort({ createdAt: -1 });
};


export const markAllNotificationsAsReadRepo = async (studentID) => {
    return notifcation.updateMany(
        { recipient: studentID, isRead: false },
        { isRead: true, readAt: new Date() }
    );
};

export const deleteNotificationRepo = async (id, studentID) => {
    return notifcation.findOneAndDelete({
        _id: id,
        recipient: studentID
    });
};


export const clearAllNotificationsRepo = async (studentID) => {
    return notifcation.deleteMany({ recipient: studentID });
};



