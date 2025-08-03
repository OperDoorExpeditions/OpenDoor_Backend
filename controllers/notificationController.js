import Notification from "../models/Notification.js";
import { getSocketIo } from "../utils/socketInstance.js";

// Send custom notification (admin/marketing)
export const sendCustomNotification = async (req, res) => {
  try {
    const { message, type = "custom", userId, sentBy = "Admin" } = req.body;
    const notification = await Notification.create({ message, type, userId, sentBy });

    const io = getSocketIo();
    if (userId) {
      io.to(userId).emit("notification", notification);
    } else {
      io.emit("notification", notification);
    }

    res.status(200).json({ success: true, data: notification });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all notifications (for admin panel modal)
export const getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get notifications for a specific user
export const getUserNotifications = async (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId) {
      return res.status(400).json({ success: false, message: "userId is required" });
    }
    const notifications = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete a notification
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndDelete(id);
    
    if (!notification) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    res.status(200).json({ success: true, message: "Notification deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Mark notification as read
export const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndUpdate(
      id,
      { read: true },
      { new: true }
    );
    
    if (!notification) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    res.status(200).json({ success: true, data: notification });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}; 

// Delete all notifications
export const deleteAllNotifications = async (req, res) => {
  try {
    const { userId } = req.query;
    const query = userId ? { userId } : {};
    
    const result = await Notification.deleteMany(query);
    
    res.status(200).json({ 
      success: true, 
      message: `Deleted ${result.deletedCount} notifications`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req, res) => {
  try {
    const { userId } = req.query;
    const query = userId ? { userId, read: false } : { read: false };
    
    const result = await Notification.updateMany(query, { read: true });
    
    res.status(200).json({ 
      success: true, 
      message: `Marked ${result.modifiedCount} notifications as read`,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get unread notifications
export const getUnreadNotifications = async (req, res) => {
  try {
    const { userId } = req.query;
    const query = { read: false };
    
    if (userId) {
      query.userId = userId;
    }
    
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(100);
    
    res.status(200).json({ 
      success: true, 
      data: notifications,
      count: notifications.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}; 

// Get unread notification count for a user
export const getUnreadCount = async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ success: false, message: "userId is required" });
    }
    const count = await Notification.countDocuments({ userId, read: false });
    res.status(200).json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}; 