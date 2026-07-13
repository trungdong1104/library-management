import Notification from "../models/Notification.js";

// @desc    Get all notifications for user
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id }).sort("-createdAt");
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification || notification.userId.toString() !== req.user.id.toString()) {
      return res.status(404).json({ message: "Không tìm thấy thông báo" });
    }
    notification.isRead = true;
    await notification.save();
    res.json({ message: "Đã đánh dấu là đã đọc" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
