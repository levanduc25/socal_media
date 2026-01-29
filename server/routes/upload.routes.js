const express = require("express");
const router = express.Router();
const uploadController = require("../controllers/upload.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { upload, uploadHandle } = require("../middlewares/upload.middleware");

router.post("/", authMiddleware, upload.array("files", 10), uploadHandle, uploadController.uploadFile);

module.exports = router;