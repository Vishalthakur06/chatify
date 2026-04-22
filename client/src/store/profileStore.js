import { create } from "zustand";
import api from "../lib/axios";
import { getSocket } from "../lib/socket";
import useAuthStore from "./authStore";
import useChatStore from "./chatStore";
import toast from "react-hot-toast";

const useProfileStore = create((set, get) => ({
  loading: false,
  blockedUsers: [],

  updateProfile: async (data) => {
    set({ loading: true });
    try {
      const res = await api.put("/users/me", data);
      useAuthStore.getState().updateUser(res.data);
      toast.success("Profile updated!");
      return true;
    } catch {
      toast.error("Failed to update profile");
      return false;
    } finally {
      set({ loading: false });
    }
  },

  updateAvatar: async (avatar) => {
    set({ loading: true });
    try {
      const res = await api.put("/users/me/avatar", { avatar });
      useAuthStore.getState().updateUser(res.data);
      // Refresh users list to show updated avatar
      await useChatStore.getState().fetchUsers();
      toast.success("Avatar updated!");
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update avatar");
      return false;
    } finally {
      set({ loading: false });
    }
  },

  updateStatus: async (status) => {
    try {
      const res = await api.put("/users/me", { status });
      useAuthStore.getState().updateUser(res.data);
      const socket = getSocket();
      if (socket) socket.emit("statusUpdate", { userId: res.data._id, status });
      toast.success("Status updated!");
    } catch {
      toast.error("Failed to update status");
    }
  },

  blockUser: async (userId) => {
    try {
      const res = await api.post(`/users/block/${userId}`);
      set({ blockedUsers: res.data.blockedUsers });
      toast.success(res.data.blocked ? "User blocked" : "User unblocked");
      return res.data.blocked;
    } catch {
      toast.error("Failed to block/unblock user");
      return null;
    }
  },

  fetchBlockedUsers: async () => {
    try {
      const res = await api.get("/users/me");
      set({ blockedUsers: res.data.blockedUsers || [] });
    } catch {}
  },
}));

export default useProfileStore;
