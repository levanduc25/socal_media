const express = require("express");
const router = express.Router();
const followController = require("../controllers/follow.controller");
const authMiddleware = require("../middlewares/auth.middleware");


router.post("/:userId/follow", authMiddleware, followController.followUser);
router.delete("/:userId/unfollow", authMiddleware, followController.unfollowUser);
router.get("/:userId/followers", authMiddleware, followController.getFollowers);
router.get("/:userId/following", authMiddleware, followController.getFollowing);
router.get("/:userId/check-follow", authMiddleware, followController.checkFollow);

module.exports = router;
