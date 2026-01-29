const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const validateHandle = require("../middlewares/validate.middleware");
const { uploadHandle } = require("../middlewares/upload.middleware");
const userController = require("../controllers/user.controller");

router.get("/profile", authMiddleware, userController.getProfile);
router.put("/profile", authMiddleware, validateHandle, userController.updateProfile);
router.post("/change-password", authMiddleware, validateHandle, userController.changePassword);
router.delete("/delete-account", authMiddleware, userController.deleteAccount);
router.get("/:id", userController.getUserbyID);
router.get("/search", userController.searchUsers);
router.post("/:id/upload-avatar", authMiddleware, uploadHandle, userController.uploadAvatar);

module.exports = router;