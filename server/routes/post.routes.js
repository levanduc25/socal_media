const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const validateHandle = require("../middlewares/validate.middleware");
const { uploadHandle } = require("../middlewares/upload.middleware");
const postController = require("../controllers/post.controller");

router.post("/", authMiddleware, validateHandle, uploadHandle, postController.createPost);
router.get("/:id", postController.getAllPosts);
router.get("/:id/posts", postController.getUserPosts);
router.get("/:id/post", postController.getPostbyID);
router.put("/:id/post", postController.updatePost);
router.delete("/:id/post", postController.deletePost);
router.post("/:id/post/like", authMiddleware, postController.likePost);

module.exports = router;