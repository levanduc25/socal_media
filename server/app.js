const express = require("express");
const cors = require("cors");
const connect = require("./config/database");
const errorMiddleware = require("./middlewares/error.middleware");

//Router
const authRouter = require("./routes/auth.routes");
const userRouter = require("./routes/user.routes");
const followRouter = require("./routes/follow.routes");
const messageRouter = require("./routes/message.routes");
const uploadRouter = require("./routes/upload.routes");
const notificationRouter = require("./routes/notification.routes");
const conversationRoutes = require("./routes/conversation.routes");
const commentRouter = require("./routes/comment.routes");
const postRouter = require("./routes/post.routes");


const app = express();
const PORT = process.env.PORT;

connect();

app.use(cors({ origin: "*"}));
app.use(express.json({ limit: "50mb"}));
app.use(express.urlencoded({ extended: true }));

app.use("/auth", authRouter);
app.use("/user", userRouter);
app.use("/follow", followRouter);
app.use("/message", messageRouter);
app.use("/upload", uploadRouter);
app.use("/notification", notificationRouter);
app.use("/conversation", conversationRoutes);
app.use("/comment", commentRouter);
app.use("/post", postRouter);

app.get("/", (req, res) => res.json({message: "Server running in port " + PORT}))
app.use(errorMiddleware);

module.exports = app;