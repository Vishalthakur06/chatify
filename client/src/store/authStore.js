import { create } from "zustand";
import api from "../lib/axios";
import { initSocket, disconnectSocket } from "../lib/socket";
import toast from "react-hot-toast";

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem("chatify_user")) || null,
  loading: false,

  register: async (data) => {
    set({ loading: true });
    try {
      const res = await api.post("/auth/register", data);
      localStorage.setItem("chatify_token", res.data.token);
      localStorage.setItem("chatify_user", JSON.stringify(res.data));
      initSocket(res.data._id);
      set({ user: res.data });
      toast.success("Account created!");
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
      return false;
    } finally {
      set({ loading: false });
    }
  },

  login: async (data) => {
    set({ loading: true });
    try {
      const res = await api.post("/auth/login", data);
      localStorage.setItem("chatify_token", res.data.token);
      localStorage.setItem("chatify_user", JSON.stringify(res.data));
      initSocket(res.data._id);
      set({ user: res.data });
      toast.success(`Welcome back, ${res.data.name}!`);
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
      return false;
    } finally {
      set({ loading: false });
    }
  },

  logout: () => {
    localStorage.removeItem("chatify_token");
    localStorage.removeItem("chatify_user");
    disconnectSocket();
    set({ user: null });
    toast.success("Logged out");
  },

  updateUser: (updated) => {
    const merged = { ...get().user, ...updated };
    localStorage.setItem("chatify_user", JSON.stringify(merged));
    set({ user: merged });
  },
}));

export default useAuthStore;
