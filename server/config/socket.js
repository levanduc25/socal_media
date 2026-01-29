const socketIO = require("socket.io");
const Conversation = require("../models/conversation.model");
const { setIO } = require("../utils/socketManager");

const initializeSocket = (server) => {
  const io = socketIO(server, {});
  setIO(io); 

  io.on("connection", (socket) => {
    console.log("New client connected:", socket.id);

    socket.on("joinConversation", async ({ conversationId, userId }) => {
      const conversation = await Conversation.findById(conversationId);
      if (!conversation) return;

      const isMember = conversation.members.some(
        (m) => m.toString() === userId
      );

      if (!isMember) return;

      socket.join(conversationId);
    });
    socket.on("messageDeleted", ({ conversationId, messageId }) => {
      socket.to(conversationId).emit("messageDeleted", messageId);
    });
    
    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });
  return io;
};

module.exports = initializeSocket;
