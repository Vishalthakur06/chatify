import { create } from "zustand";

const useThemeStore = create((set) => ({
  isDark: localStorage.getItem("chatify_theme") === "dark",
  toggle: () =>
    set((s) => {
      const next = !s.isDark;
      localStorage.setItem("chatify_theme", next ? "dark" : "light");
      document.documentElement.classList.toggle("dark", next);
      return { isDark: next };
    }),
  init: () => {
    const isDark = localStorage.getItem("chatify_theme") === "dark";
    document.documentElement.classList.toggle("dark", isDark);
  },
}));

export default useThemeStore;
