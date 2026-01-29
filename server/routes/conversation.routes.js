const express = require("express");
const router = express.Router();
const conversationController = require("../controllers/conversation.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validateHandle = require("../middlewares/validate.middleware");

router.post("/", authMiddleware, validateHandle, conversationController.createConversation);
router.get("/", authMiddleware, conversationController.getAllConversations);
router.get("/:conversationId", authMiddleware, conversationController.getConversationsbyId);
router.delete("/:conversationId", authMiddleware, conversationController.deleteConversation);
router.post("/:conversationId/add-participants", authMiddleware, validateHandle, conversationController.addParticipants);

module.exports = router;