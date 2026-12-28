
import {
    getMyNotificationsService,
    clearAllNotificationsService,
    deleteNotificationService,
    markAllNotificationsAsReadService
} from "../service/notifcationService.js";

export const getMyNotificationsController=async(req,res,next)=>{
    try{

        const recipient= req.user._id ;
        const getMyNotifcation= await getMyNotificationsService(recipient);
            res.status(200).json({
            success: true,
            message: "Notification is retrvied successfully.",
            data: getMyNotifcation
        });
    }catch(error){
        next(error);
    };
};

export const clearAllNotificationsController=async(req,res,next)=>{
    try{

        const recipient= req.user._id ;
        const clearNotifcation= await clearAllNotificationsService(recipient);
            res.status(200).json({
            success: true,
            message: "Notification is cleared successfully.",
            data: clearNotifcation
        });
    }catch(error){
        next(error);
    };
};

export const deleteNotificationController=async(req,res,next)=>{
    try{

        const recipient= req.user._id ;
        const id=req.params._id;
        const deleteNotifcation= await deleteNotificationService(id,recipient);
            res.status(200).json({
            success: true,
            message: "Notification is deleted successfully.",
            data: deleteNotifcation
        });
    }catch(error){
        next(error);
    };
};

export const markAllNotificationsAsReadController=async(req,res,next)=>{
    try{

        const recipient= req.user._id ;
        const markAllNotifcationAsRead= await markAllNotificationsAsReadService(recipient);
            res.status(200).json({
            success: true,
            message: "Notifications are marked as read successfully.",
            data: markAllNotifcationAsRead
        });
    }catch(error){
        next(error);
    };
};