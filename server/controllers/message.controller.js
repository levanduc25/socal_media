const Message = require("../models/message.model");
const Conversation = require("../models/conversation.model");
const { getIO } = require("../utils/socketManager");

exports.sendMessage = async (req, res) => {
  const { conversationId, text, image } = req.body;
  const senderId = req.user.id;

  try {
    if (!text && !image) {
      return res.status(400).json({ message: "Message content is required" });
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const isMember = conversation.members.some(
      (member) => member.toString() === senderId
    );
    if (!isMember) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const message = new Message({
      conversationId,
      senderId,
      text,
      image,
    });

    await message.save();

    const populatedMessage = await message.populate(
      "senderId",
      "username avatar"
    );

    const io = getIO();
    io.to(conversationId).emit("message", populatedMessage);

    res.json({ message: "Message sent successfully", data: populatedMessage });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getConversations = async (req, res) => {
  const userId = req.user.id;
  try {
    const conversations = await Conversation.find({
      members: { $in: [userId] },
    }).populate("members", "username avatar");
    return res.json(conversations);
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
exports.deleteMessage = async (req, res) => {
  const { messageId } = req.params;
  try {
    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }
    await message.deleteOne();
    const io = getIO();
    io.to(message.conversationId).emit("messageDeleted", messageId);
    return res.json({ message: "Message deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
exports.markAsRead = async (req, res) => {
  const { messageId } = req.params;
  try {
    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }
    message.isRead = true;
    await message.save();
    const io = getIO();
    io.to(message.conversationId).emit("messageRead", messageId);
    return res.json({ message: "Message marked as read successfully" });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
};
exports.getMessagesbyConversation = async (req, res) => {
  const { conversationId } = req.params;
  try {
    const messages = await Message.find({ conversationId }).sort({
      createdAt: -1,
    });
    return res.json(messages);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
};
exports.updateMessage = async (req, res) => {
  const { messageId } = req.params;
  const { text, image } = req.body;
  try {
    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }
    message.text = text;
    message.image = image;
    await message.save();
    const io = getIO();
    io.to(message.conversationId).emit("messageUpdated", message);
    return res.json({ message: "Message updated successfully", message });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
