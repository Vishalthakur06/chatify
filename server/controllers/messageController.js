import Message from "../models/Message.js";
import User from "../models/User.js";

export const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.user._id },
      ],
    })
      .populate("replyTo", "message sender audioUrl deleted")
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { receiverId, message, audioUrl, replyTo } = req.body;
    if (!receiverId || (!message && !audioUrl))
      return res.status(400).json({ message: "receiverId and message/audio required" });

    const newMessage = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      message: message || "",
      audioUrl: audioUrl || "",
      replyTo: replyTo || null,
    });
    const populated = await newMessage.populate("replyTo", "message sender audioUrl deleted");
    res.status(201).json({ ...populated.toObject(), senderName: req.user.name });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const msg = await Message.findById(req.params.id);
    if (!msg) return res.status(404).json({ message: "Message not found" });
    if (msg.sender.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not allowed" });
    msg.deleted = true;
    msg.message = "";
    msg.audioUrl = "";
    await msg.save();
    res.json(msg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const editMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const msg = await Message.findById(req.params.id);
    if (!msg) return res.status(404).json({ message: "Message not found" });
    if (msg.sender.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not allowed" });
    if (msg.deleted) return res.status(400).json({ message: "Cannot edit deleted message" });
    msg.message = message;
    msg.edited = true;
    await msg.save();
    res.json(msg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const reactToMessage = async (req, res) => {
  try {
    const { emoji } = req.body;
    const msg = await Message.findById(req.params.id);
    if (!msg) return res.status(404).json({ message: "Message not found" });

    const existingIdx = msg.reactions.findIndex(
      (r) => r.userId.toString() === req.user._id.toString()
    );
    if (existingIdx !== -1) {
      if (msg.reactions[existingIdx].emoji === emoji) {
        msg.reactions.splice(existingIdx, 1); // toggle off
      } else {
        msg.reactions[existingIdx].emoji = emoji; // change reaction
      }
    } else {
      msg.reactions.push({ emoji, userId: req.user._id });
    }
    await msg.save();
    res.json(msg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const markRead = async (req, res) => {
  try {
    const { senderId } = req.body;
    await Message.updateMany(
      { sender: senderId, receiver: req.user._id, readBy: { $ne: req.user._id } },
      { $push: { readBy: req.user._id } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } }).select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
