const Notification = require("../models/notification.model");
const User = require("../models/user.model");

exports.getNotifications = async (req, res) => {
  const userId = req.user.id;

  try {
    const notifications = await Notification.find({ recipientId: userId })
      .sort({ createdAt: -1 })
      .populate("senderId", "username avatar")
      .populate("postId", "content images");

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.markAsRead = async (req, res) => {
  const { notificationId } = req.params;
  try {
    const notification = await Notification.findById({
      recipientId: notificationId,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteNotification = async (req, res) => {
  const { notificationId } = req.params;
  try {
    const notification = await Notification.findById(notificationId);
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }
    await notification.deleteOne();
    return res.json({ message: "Notification deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getUnreadCount = async (req, res) => {
  const userId = req.user.id;

  try {
    const unreadCount = await Notification.countDocuments({
      recipientId: userId,
      isRead: false,
    });

    res.json({ unreadCount });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
exports.createNotification = async (req, res) => {
  const { content, postId, type, senderId } = req.body
  if (!content || !postId || !type || !senderId) {
    return res.status(400).json({ message: "Missing data" });
  }
  try {
    const user = await User.findById(senderId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const notification = new Notification({
      recipientId: user._id,
      senderId,
      content,
      postId,
      type,
    });
    await notification.save();
    res.json({ message: "Notification created successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
