const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const validateHandle = require("../middlewares/validate.middleware");
const messageController = require("../controllers/message.controller");
const { uploadHandle } = require("../middlewares/upload.middleware");

router.post("/", authMiddleware, validateHandle, uploadHandle, messageController.sendMessage);
router.get("/", authMiddleware, messageController.getConversations);
router.delete("/:messageId", authMiddleware, messageController.deleteMessage);
router.post("/:messageId/mark-as-read", authMiddleware, messageController.markAsRead);
router.get("/:conversationId/messages", authMiddleware, messageController.getMessagesbyConversation);
router.put("/:messageId", authMiddleware, validateHandle, messageController.updateMessage);

module.exports = router;
