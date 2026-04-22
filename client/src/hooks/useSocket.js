import { useEffect } from "react";
import { initSocket } from "../lib/socket";
import useAuthStore from "../store/authStore";
import useChatStore from "../store/chatStore";
import useNotificationStore from "../store/notificationStore";

const useSocket = () => {
  const { user } = useAuthStore();
  const { addMessage, setOnlineUsers, setTyping, applyDelete, applyEdit, applyReaction, applyRead, setUserStatus, setUserLastSeen, selectedUser } = useChatStore();
  const { addUnread, showNotification, playSound } = useNotificationStore();

  useEffect(() => {
    if (!user) return;
    const socket = initSocket(user._id);

    socket.on("receiveMessage", (msg) => {
      addMessage(msg);
      if (selectedUser?._id !== msg.senderId) {
        addUnread(msg.senderId);
        showNotification(`New message from ${msg.senderName || "User"}`, {
          body: msg.message || "🎤 Voice message",
          tag: `msg-${msg.senderId}`,
        });
      } else {
        playSound();
      }
    });

    socket.on("onlineUsers", setOnlineUsers);
    socket.on("typing", ({ senderId }) => setTyping(senderId, true));
    socket.on("stopTyping", ({ senderId }) => setTyping(senderId, false));
    socket.on("messageDeleted", ({ messageId }) => applyDelete(messageId));
    socket.on("messageEdited", ({ messageId, message }) => applyEdit(messageId, message));
    socket.on("messageReacted", ({ messageId, reactions }) => applyReaction(messageId, reactions));
    socket.on("messagesRead", () => applyRead());
    socket.on("userStatusUpdate", ({ userId, status }) => setUserStatus(userId, status));
    socket.on("userLastSeen", ({ userId, time }) => setUserLastSeen(userId, time));

    return () => {
      socket.off("receiveMessage");
      socket.off("onlineUsers");
      socket.off("typing");
      socket.off("stopTyping");
      socket.off("messageDeleted");
      socket.off("messageEdited");
      socket.off("messageReacted");
      socket.off("messagesRead");
      socket.off("userStatusUpdate");
      socket.off("userLastSeen");
    };
  }, [user, selectedUser]);
};

export default useSocket;
