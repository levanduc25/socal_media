const User = require("../models/user.model");
const Comment = require("../models/comment.model");
const Post = require("../models/post.model");

exports.createComment = async (req, res) => {
  const { postId, text, image } = req.body;
  const userId = req.user.id;
  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    const comment = new Comment({
      postId,
      userId,
      text,
      image,
    });
    await comment.save();
    post.commentCount++;
    await post.save();
    return res
      .status(201)
      .json({ message: "Comment created successfully", comment });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
exports.getCommentsbyPost = async (req, res) => {
  const { postId } = req.params;
  try {
    const comments = await Comment.find({ postId }).sort({ createdAt: -1 });
    return res.json(comments);
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
exports.updateComment = async (req, res) => {
  const { postId } = req.params;
  const { text, image } = req.body;
  try {
    const comment = await Comment.findById(postId);
    if (!comment) {
      res.status(404).json({ message: "Comment not found" });
    }
    comment.text = text;
    comment.image = image;
    await comment.save();
    return res.json({ message: "Comment updated successfully", comment });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
exports.deleteComment = async (req, res) => {
  const { postId } = req.params;
  try {
    const comment = await Comment.findById(postId);
    if (!comment) {
      res.status(404).json({ message: "Comment not found" });
    }
    await comment.deleteOne();
    return res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
exports.likeComment = async (req, res) => {
  const { postId } = req.params;
  try {
    const comment = await Comment.findById(postId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }
    const userId = req.user.id;
    if (comment.likes.includes(userId)) {
      comment.likes = comment.likes.filter(
        (like) => like.toString() !== userId
      );
      comment.likeCount--;
    } else {
      comment.likes.push(userId);
      comment.likeCount++;
    }
    await comment.save();
    return res.json({
      message: "Comment liked/unliked successfully",
      likeCount: comment.likeCount,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
