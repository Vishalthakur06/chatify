import { create } from "zustand";
import toast from "react-hot-toast";

const useNotificationStore = create((set, get) => ({
  unreadCount: {},
  notificationSound: null,

  initSound: () => {
    const audio = new Audio("data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQIAAAAAAA==");
    set({ notificationSound: audio });
  },

  playSound: () => {
    const audio = get().notificationSound;
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
  },

  addUnread: (userId) => {
    set((s) => ({
      unreadCount: {
        ...s.unreadCount,
        [userId]: (s.unreadCount[userId] || 0) + 1,
      },
    }));
  },

  clearUnread: (userId) => {
    set((s) => ({
      unreadCount: { ...s.unreadCount, [userId]: 0 },
    }));
  },

  showNotification: (title, options = {}) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, {
        icon: "/favicon.svg",
        badge: "/favicon.svg",
        ...options,
      });
      get().playSound();
    }
  },

  requestPermission: async () => {
    if ("Notification" in window && Notification.permission === "default") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }
    return Notification.permission === "granted";
  },
}));

export default useNotificationStore;
