import { useEffect } from "react";
import { initSocket, getSocket } from "../lib/socket";
import useAuthStore from "../store/authStore";
import useChatStore from "../store/chatStore";

const useSocket = () => {
  const { user } = useAuthStore();
  const { addMessage, setOnlineUsers, setTyping } = useChatStore();

  useEffect(() => {
    if (!user) return;
    const socket = initSocket(user._id);

    socket.on("receiveMessage", addMessage);
    socket.on("onlineUsers", setOnlineUsers);
    socket.on("typing", ({ senderId }) => setTyping(senderId, true));
    socket.on("stopTyping", ({ senderId }) => setTyping(senderId, false));

    return () => {
      socket.off("receiveMessage", addMessage);
      socket.off("onlineUsers", setOnlineUsers);
      socket.off("typing");
      socket.off("stopTyping");
    };
  }, [user]);
};

export default useSocket;
