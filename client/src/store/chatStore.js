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
  loadingUsers: false,
  loadingMessages: false,

  setOnlineUsers: (users) => set({ onlineUsers: users }),

  setTyping: (senderId, isTyping) =>
    set((s) => ({ typingUsers: { ...s.typingUsers, [senderId]: isTyping } })),

  fetchUsers: async () => {
    set({ loadingUsers: true });
    try {
      const res = await api.get("/messages/users");
      set({ users: res.data });
    } catch (err) {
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
    } catch {
      toast.error("Failed to load messages");
    } finally {
      set({ loadingMessages: false });
    }
  },

  sendMessage: async (receiverId, message) => {
    try {
      const res = await api.post("/messages", { receiverId, message });
      set((s) => ({ messages: [...s.messages, res.data] }));
      const socket = getSocket();
      if (socket) {
        socket.emit("sendMessage", {
          receiverId,
          message,
          senderId: res.data.sender,
          _id: res.data._id,
          createdAt: res.data.createdAt,
        });
      }
    } catch {
      toast.error("Failed to send message");
    }
  },

  addMessage: (msg) => {
    const { selectedUser } = get();
    if (selectedUser && (msg.senderId === selectedUser._id || msg.receiverId === selectedUser._id)) {
      set((s) => ({ messages: [...s.messages, msg] }));
    }
  },
}));

export default useChatStore;
