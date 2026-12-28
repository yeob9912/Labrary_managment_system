import { getMyNotificationsController,
         markAllNotificationsAsReadController ,
         deleteNotificationController,
         clearAllNotificationsController } from "../controller/notifcationController.js";
import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/authorizeRoles.js";
const router = Router();
router.get("/notifications", 
    authMiddleware, 
    authorizeRoles("admin", "student"),
     getMyNotificationsController);

router.patch("/notifications/read-all", 
    authMiddleware, 
    authorizeRoles("admin", "student"),
     markAllNotificationsAsReadController);

router.delete("/notifications/:_id",
     authMiddleware,
      authorizeRoles("admin", "student"),
       deleteNotificationController);

router.delete("/notifications",
     authMiddleware, 
     authorizeRoles("admin", "student"),
      clearAllNotificationsController);

export default router;