const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const validateHandle = require("../middlewares/validate.middleware");
const { uploadHandle } = require("../middlewares/upload.middleware");
const notificationController = require("../controllers/notification.controller");

router.post("/", authMiddleware, validateHandle, uploadHandle, notificationController.createNotification);
router.get("/", authMiddleware, notificationController.getNotifications);
router.put("/:notificationId/mark-as-read", authMiddleware, notificationController.markAsRead);
router.delete("/:notificationId", authMiddleware, notificationController.deleteNotification);
router.get("/unread-count", authMiddleware, notificationController.getUnreadCount);

module.exports = router;
