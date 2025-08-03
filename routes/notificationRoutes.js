import express from "express";
import { 
  sendCustomNotification, 
  getAllNotifications, 
  getUserNotifications, 
  deleteNotification, 
  markNotificationAsRead,
  deleteAllNotifications,
  markAllAsRead,
  getUnreadNotifications,
  getUnreadCount
} from "../controllers/notificationController.js";
const router = express.Router();

router.post("/send", sendCustomNotification);
router.get("/", getAllNotifications);
router.get("/user", getUserNotifications);
router.delete("/:id", deleteNotification);
router.patch("/:id/read", markNotificationAsRead);
router.delete("/all", deleteAllNotifications);
router.patch("/mark-all-read", markAllAsRead);
router.get("/unread", getUnreadNotifications);
router.get("/unread-count", getUnreadCount);

export default router; 