const Follow = require("../models/follow.model");
const User = require("../models/user.model");

exports.followUser = async (req, res) => {
  const { userId } = req.params;
  const followerId = req.user.id;
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const follow = new Follow({
      userId,
      followerId,
    });
    await follow.save();
    return res.json({ message: "User followed successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
exports.unfollowUser = async (req, res) => {
  const followerId = req.user.id;
  const followingId = req.params.userId;
  try {
    if (followerId === followingId) {
      return res.status(404).json({ message: "Cannot unfollow myself" });
    }
    const user = await User.findById(followingId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const result = await Follow.findByIdAndDelete({
      followerId,
      followingId,
    });
    if (!result) {
      return res.status(201).json({ message: "Cannot find result" });
    }
    return res.status(201).json({ message: "Unfollow successfully" });
  } catch (error) {
    return res.status(500).json({ messsage: "Server error" });
  }
};
exports.getFollowers = async (req, res) => {
  const { userId } = req.params;

  try {
    const followers = await Follow.find({ followingId: userId }).populate(
      "followerId",
      "username avatar"
    );

    res.json(followers);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getFollowing = async (req, res) => {
  const { userId } = req.params;

  try {
    const following = await Follow.find({ followerId: userId }).populate(
      "followingId",
      "username avatar"
    );

    res.json(following);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.checkFollow = async (req, res) => {
  const { userId } = req.params;

  try {
    const followerId = req.user.id;
    const follow = await Follow.findOne({
      followerId,
      followingId: userId,
    });
    if (follow) {
      return res.json({ isFollowing: true });
    } else {
      return res.json({ isFollowing: false });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

