import { useEffect, useRef, useState, useCallback } from "react";
import { RiSendPlaneFill, RiArrowLeftLine } from "react-icons/ri";
import useChatStore from "../store/chatStore";
import useAuthStore from "../store/authStore";
import { getSocket } from "../lib/socket";
import Avatar from "./Avatar";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import Spinner from "./Spinner";

const ChatWindow = ({ onBack }) => {
  const { selectedUser, messages, sendMessage, onlineUsers, typingUsers, loadingMessages } = useChatStore();
  const { user } = useAuthStore();
  const [text, setText] = useState("");
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  const isOnline = onlineUsers.includes(selectedUser?._id);
  const isTyping = typingUsers[selectedUser?._id];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleTyping = useCallback((val) => {
    setText(val);
    const socket = getSocket();
    if (!socket || !selectedUser) return;
    socket.emit("typing", { receiverId: selectedUser._id, senderId: user._id });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("stopTyping", { receiverId: selectedUser._id, senderId: user._id });
    }, 1500);
  }, [selectedUser, user]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const socket = getSocket();
    if (socket && selectedUser) {
      socket.emit("stopTyping", { receiverId: selectedUser._id, senderId: user._id });
    }
    await sendMessage(selectedUser._id, text.trim());
    setText("");
  };

  if (!selectedUser) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">💬</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Welcome to Chatify</h3>
          <p className="text-gray-400 mt-2 text-sm">Select a user to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900 h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shadow-sm">
        <button onClick={onBack} className="md:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
          <RiArrowLeftLine size={20} />
        </button>
        <Avatar name={selectedUser.name} size="md" online={isOnline} />
        <div>
          <p className="font-semibold text-sm">{selectedUser.name}</p>
          <p className={`text-xs ${isTyping ? "text-indigo-500" : isOnline ? "text-green-500" : "text-gray-400"}`}>
            {isTyping ? "typing..." : isOnline ? "Online" : "Offline"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        {loadingMessages ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <p className="text-gray-400 text-sm">No messages yet. Say hi! 👋</p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg._id}
              message={msg}
              isMine={msg.sender === user._id || msg.senderId === user._id}
            />
          ))
        )}
        {isTyping && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="px-4 py-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <input
            value={text}
            onChange={(e) => handleTyping(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-gray-100 placeholder-gray-400"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-all duration-150 active:scale-95"
          >
            <RiSendPlaneFill size={18} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatWindow;
