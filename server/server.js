import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import messageRoutes from "./routes/messages.js";
import userRoutes from "./routes/users.js";

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);

app.get("/", (_, res) => res.json({ message: "Chatify API running" }));

// Socket.IO
const onlineUsers = new Map(); // userId -> socketId

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  if (userId) {
    onlineUsers.set(userId, socket.id);
    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
  }

  socket.on("sendMessage", (data) => {
    const receiverSocket = onlineUsers.get(data.receiverId);
    if (receiverSocket) io.to(receiverSocket).emit("receiveMessage", data);
  });

  socket.on("typing", ({ receiverId, senderId }) => {
    const receiverSocket = onlineUsers.get(receiverId);
    if (receiverSocket) io.to(receiverSocket).emit("typing", { senderId });
  });

  socket.on("stopTyping", ({ receiverId, senderId }) => {
    const receiverSocket = onlineUsers.get(receiverId);
    if (receiverSocket) io.to(receiverSocket).emit("stopTyping", { senderId });
  });

  socket.on("deleteMessage", ({ messageId, receiverId }) => {
    const receiverSocket = onlineUsers.get(receiverId);
    if (receiverSocket) io.to(receiverSocket).emit("messageDeleted", { messageId });
  });

  socket.on("editMessage", ({ messageId, message, receiverId }) => {
    const receiverSocket = onlineUsers.get(receiverId);
    if (receiverSocket) io.to(receiverSocket).emit("messageEdited", { messageId, message });
  });

  socket.on("reactMessage", ({ messageId, reactions, receiverId }) => {
    const receiverSocket = onlineUsers.get(receiverId);
    if (receiverSocket) io.to(receiverSocket).emit("messageReacted", { messageId, reactions });
  });

  socket.on("markRead", ({ senderId, receiverId }) => {
    const senderSocket = onlineUsers.get(senderId);
    if (senderSocket) io.to(senderSocket).emit("messagesRead", { by: receiverId });
  });

  socket.on("userOnline", async (userId) => {
    if (userId) {
      onlineUsers.set(userId, socket.id);
      io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    }
  });

  socket.on("statusUpdate", ({ userId, status }) => {
    io.emit("userStatusUpdate", { userId, status });
  });

  socket.on("disconnect", async () => {
    if (userId) {
      await fetch(`http://localhost:${process.env.PORT || 5000}/api/users/lastseen`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${socket.handshake.auth.token}` },
      }).catch(() => {});
      io.emit("userLastSeen", { userId, time: new Date() });
      onlineUsers.delete(userId);
      io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
