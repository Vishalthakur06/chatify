import { create } from "zustand";
import api from "../lib/axios";
import { getSocket } from "../lib/socket";
import toast from "react-hot-toast";

const useChatStore = create((set, get) => ({
  users: [],
  selectedUser: null,
  messages: [],
  onlineUsers: [],
  typingUsers: {},
  userStatuses: {},
  userLastSeen: {},
  loadingUsers: false,
  loadingMessages: false,

  setOnlineUsers: (users) => set({ onlineUsers: users }),
  setTyping: (senderId, isTyping) =>
    set((s) => ({ typingUsers: { ...s.typingUsers, [senderId]: isTyping } })),
  setUserStatus: (userId, status) =>
    set((s) => ({ userStatuses: { ...s.userStatuses, [userId]: status } })),
  setUserLastSeen: (userId, time) =>
    set((s) => ({ userLastSeen: { ...s.userLastSeen, [userId]: time } })),

  fetchUsers: async () => {
    set({ loadingUsers: true });
    try {
      const res = await api.get("/messages/users");
      set({ users: res.data });
    } catch {
      toast.error("Failed to load users");
    } finally {
      set({ loadingUsers: false });
    }
  },

  selectUser: async (user) => {
    set({ selectedUser: user, messages: [], loadingMessages: true });
    try {
      const res = await api.get(`/messages/${user._id}`);
      set({ messages: res.data });
      // Clear unread when opening chat
      const { clearUnread } = require("../store/notificationStore").default.getState();
      clearUnread(user._id);
    } catch {
      toast.error("Failed to load messages");
    } finally {
      set({ loadingMessages: false });
    }
  },

  sendMessage: async (receiverId, message, audioUrl = "", replyTo = null) => {
    try {
      const res = await api.post("/messages", { receiverId, message, audioUrl, replyTo });
      set((s) => ({ messages: [...s.messages, res.data] }));
      const socket = getSocket();
      if (socket) {
        socket.emit("sendMessage", { ...res.data, senderId: res.data.sender, receiverId });
      }
    } catch {
      toast.error("Failed to send message");
    }
  },

  deleteMessage: async (messageId) => {
    const { selectedUser } = get();
    try {
      const res = await api.delete(`/messages/${messageId}`);
      set((s) => ({ messages: s.messages.map((m) => m._id === messageId ? res.data : m) }));
      const socket = getSocket();
      if (socket && selectedUser) {
        socket.emit("deleteMessage", { messageId, receiverId: selectedUser._id });
      }
    } catch {
      toast.error("Failed to delete message");
    }
  },

  editMessage: async (messageId, message) => {
    const { selectedUser } = get();
    try {
      const res = await api.put(`/messages/${messageId}`, { message });
      set((s) => ({ messages: s.messages.map((m) => m._id === messageId ? res.data : m) }));
      const socket = getSocket();
      if (socket && selectedUser) {
        socket.emit("editMessage", { messageId, message, receiverId: selectedUser._id });
      }
    } catch {
      toast.error("Failed to edit message");
    }
  },

  reactToMessage: async (messageId, emoji) => {
    const { selectedUser } = get();
    try {
      const res = await api.post(`/messages/${messageId}/react`, { emoji });
      set((s) => ({ messages: s.messages.map((m) => m._id === messageId ? res.data : m) }));
      const socket = getSocket();
      if (socket && selectedUser) {
        socket.emit("reactMessage", { messageId, reactions: res.data.reactions, receiverId: selectedUser._id });
      }
    } catch {
      toast.error("Failed to react");
    }
  },

  markRead: async (senderId) => {
    const { selectedUser } = get();
    try {
      await api.post("/messages/read", { senderId });
      const socket = getSocket();
      if (socket && selectedUser) {
        socket.emit("markRead", { senderId, receiverId: selectedUser._id });
      }
    } catch {}
  },

  addMessage: (msg) => {
    const { selectedUser } = get();
    if (selectedUser && (msg.sender === selectedUser._id || msg.senderId === selectedUser._id)) {
      set((s) => ({ messages: [...s.messages, msg] }));
    }
  },

  applyDelete: (messageId) =>
    set((s) => ({
      messages: s.messages.map((m) =>
        m._id === messageId ? { ...m, deleted: true, message: "", audioUrl: "" } : m
      ),
    })),

  applyEdit: (messageId, message) =>
    set((s) => ({
      messages: s.messages.map((m) =>
        m._id === messageId ? { ...m, message, edited: true } : m
      ),
    })),

  applyReaction: (messageId, reactions) =>
    set((s) => ({
      messages: s.messages.map((m) => m._id === messageId ? { ...m, reactions } : m),
    })),

  applyRead: () =>
    set((s) => ({
      messages: s.messages.map((m) => ({ ...m, _read: true })),
    })),

  clearChat: (userId) => {
    set((s) => ({
      messages: s.selectedUser?._id === userId ? [] : s.messages,
    }));
  },
}));

export default useChatStore;
