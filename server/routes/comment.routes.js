const express = require("express");
const router = express.Router();
const commentController = require("../controllers/comment.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validateHandle = require("../middlewares/validate.middleware");

router.post("/", authMiddleware, validateHandle, commentController.createComment);
router.get("/:postId", commentController.getCommentsbyPost);
router.put("/:postId", authMiddleware, validateHandle, commentController.updateComment);
router.post("/:postId/like", authMiddleware, commentController.likeComment);
router.delete("/:postId", authMiddleware, commentController.deleteComment);

module.exports = router;