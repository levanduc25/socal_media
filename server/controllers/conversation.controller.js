const Conversation = require("../models/conversation.model");
const Message = require("../models/message.model");

exports.createConversation = async (req, res) => {
  const { members } = req.body;
  const senderId = req.user.id;

  try {
    const uniqueMembers = [...new Set([...members, senderId])];

    const conversation = new Conversation({
      members: uniqueMembers,
      isGroup: uniqueMembers.length > 2,
      admin: senderId,
    });

    await conversation.save();
    res.status(201).json({ conversation });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


exports.getAllConversations = async (req, res) => {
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

exports.getConversationsbyId = async (req, res) => {
  const { conversationId } = req.params;
  try {
    const conversation = await Conversation.findById(conversationId).populate(
      "members",
      "username avatar"
    );
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    return res.json(conversation);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
};

exports.deleteConversation = async (req, res) => {
  const { conversationId } = req.params;
  const userId = req.user.id;

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    return res.status(404).json({ message: "Conversation not found" });
  }

  if (conversation.admin.toString() !== userId) {
    return res.status(403).json({ message: "Not authorized" });
  }

  await Message.deleteMany({ conversationId });
  await conversation.deleteOne();

  res.json({ message: "Conversation deleted successfully" });
};


exports.addParticipants = async (req, res) => {
  const { conversationId } = req.params;
  const { participants } = req.body;
  const userId = req.user.id;

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    return res.status(404).json({ message: "Conversation not found" });
  }

  if (conversation.admin.toString() !== userId) {
    return res.status(403).json({ message: "Only admin can add members" });
  }

  participants.forEach((p) => {
    if (!conversation.members.includes(p)) {
      conversation.members.push(p);
    }
  });

  await conversation.save();
  res.json(conversation);
};

exports.removeParticipants = async (req, res) => {
  const { conversationId } = req.params;
  const { participants } = req.body;
  try {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    conversation.members = conversation.members.filter(
      (member) => !participants.includes(member.toString())
    );
    await conversation.save();
    return res.json({
      message: "Participants removed successfully",
      conversation,
    });
  } catch (error) {
    return res.status(500).json({ message: "Sever error" });
  }
};
