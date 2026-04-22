import { useEffect, useRef, useState, useCallback } from "react";
import { RiSendPlaneFill, RiArrowLeftLine, RiMicLine, RiStopCircleLine, RiCloseLine, RiReplyLine, RiEmotionLine, RiMoreLine, RiUserForbidLine, RiUserFollowLine, RiDeleteBin2Line } from "react-icons/ri";
import EmojiPicker from "emoji-picker-react";
import useChatStore from "../store/chatStore";
import useAuthStore from "../store/authStore";
import useProfileStore from "../store/profileStore";
import { getSocket } from "../lib/socket";
import Avatar from "./Avatar";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import Spinner from "./Spinner";

const ChatWindow = ({ onBack }) => {
  const { selectedUser, messages, sendMessage, onlineUsers, typingUsers, userStatuses, loadingMessages, markRead, clearChat } = useChatStore();
  const { user } = useAuthStore();
  const { blockedUsers, blockUser } = useProfileStore();
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [recording, setRecording] = useState(false);
  const inputRef = useRef(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);
  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);
  const timerRef = useRef(null);

  const isOnline = onlineUsers.includes(selectedUser?._id);
  const isTyping = typingUsers[selectedUser?._id];
  const isBlocked = blockedUsers.map(String).includes(String(selectedUser?._id));
  const userStatus = userStatuses[selectedUser?._id] || selectedUser?.status;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (selectedUser) markRead(selectedUser._id);
  }, [selectedUser, messages.length]);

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
    if (socket && selectedUser) socket.emit("stopTyping", { receiverId: selectedUser._id, senderId: user._id });
    await sendMessage(selectedUser._id, text.trim(), "", replyTo?._id || null);
    setText("");
    setReplyTo(null);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];
      mediaRecorder.current.ondataavailable = (e) => audioChunks.current.push(e.data);
      mediaRecorder.current.start();
      setRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => setRecordingTime((t) => t + 1), 1000);
    } catch {
      alert("Microphone permission denied");
    }
  };

  const stopRecording = () => {
    mediaRecorder.current?.stop();
    clearInterval(timerRef.current);
    setRecording(false);
    mediaRecorder.current.onstop = async () => {
      const blob = new Blob(audioChunks.current, { type: "audio/webm" });
      const reader = new FileReader();
      reader.onloadend = async () => {
        await sendMessage(selectedUser._id, "", reader.result, replyTo?._id || null);
        setReplyTo(null);
      };
      reader.readAsDataURL(blob);
      mediaRecorder.current.stream.getTracks().forEach((t) => t.stop());
    };
  };

  const cancelRecording = () => {
    mediaRecorder.current?.stop();
    mediaRecorder.current?.stream?.getTracks().forEach((t) => t.stop());
    clearInterval(timerRef.current);
    setRecording(false);
    setRecordingTime(0);
    audioChunks.current = [];
  };

  const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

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
        <Avatar name={selectedUser.name} avatar={selectedUser.avatar} size="md" online={isOnline} />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">{selectedUser.name}</p>
          <p className={`text-xs truncate ${isTyping ? "text-indigo-500" : isOnline ? "text-green-500" : "text-gray-400"}`}>
            {isTyping ? "typing..." : isOnline ? (userStatus || "Online") : "Offline"}
          </p>
        </div>
        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">
            <RiMoreLine size={18} />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-10 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-20 min-w-[150px] overflow-hidden">
              <button
                onClick={() => { clearChat(selectedUser._id); setShowMenu(false); }}
                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-orange-500 border-b border-gray-100 dark:border-gray-700">
                <RiDeleteBin2Line size={15} /> Clear Chat
              </button>
              <button
                onClick={async () => { await blockUser(selectedUser._id); setShowMenu(false); }}
                className={`flex items-center gap-2 w-full px-4 py-2.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${isBlocked ? "text-green-600" : "text-red-500"}`}>
                {isBlocked ? <><RiUserFollowLine size={15} /> Unblock</> : <><RiUserForbidLine size={15} /> Block</>}
              </button>
            </div>
          )}
        </div>
      </div>

      {isBlocked && (
        <div className="px-4 py-2 bg-red-50 dark:bg-red-900/20 border-b border-red-100 dark:border-red-800 text-center">
          <p className="text-xs text-red-500">You have blocked this user. <button onClick={() => blockUser(selectedUser._id)} className="underline font-medium">Unblock</button></p>
        </div>
      )}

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
              onReply={setReplyTo}
            />
          ))
        )}
        {isTyping && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {replyTo && (
        <div className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/20 border-t border-indigo-100 dark:border-indigo-800 flex items-center gap-2">
          <RiReplyLine className="text-indigo-500 shrink-0" size={16} />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-indigo-600">Replying to</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {replyTo.audioUrl ? "🎤 Voice message" : replyTo.message}
            </p>
          </div>
          <button onClick={() => setReplyTo(null)} className="text-gray-400 hover:text-gray-600 shrink-0">
            <RiCloseLine size={16} />
          </button>
        </div>
      )}

      {/* Input */}
      <div className="relative px-4 py-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
        {isBlocked ? (
          <p className="text-center text-sm text-gray-400 py-1">You can't send messages to a blocked user</p>
        ) : recording ? (
          <div className="flex items-center gap-3">
            <button onClick={cancelRecording} className="p-2 text-gray-400 hover:text-red-500">
              <RiCloseLine size={20} />
            </button>
            <div className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-sm text-red-500 font-medium">{fmtTime(recordingTime)}</span>
              <span className="text-xs text-red-400">Recording...</span>
            </div>
            <button onClick={stopRecording} className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl active:scale-95">
              <RiStopCircleLine size={18} />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend}>
            {showEmojiPicker && (
              <div className="absolute bottom-20 left-4 z-50">
                <EmojiPicker
                  onEmojiClick={(e) => {
                    handleTyping(text + e.emoji);
                    inputRef.current?.focus();
                  }}
                  theme={document.documentElement.classList.contains("dark") ? "dark" : "light"}
                  height={380}
                  width={300}
                  searchDisabled={false}
                  skinTonesDisabled
                  previewConfig={{ showPreview: false }}
                />
              </div>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className={`p-2.5 rounded-xl transition-all duration-150 shrink-0 ${
                  showEmojiPicker
                    ? "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                }`}
              >
                <RiEmotionLine size={18} />
              </button>
              <input
                ref={inputRef}
                value={text}
                onChange={(e) => handleTyping(e.target.value)}
                onFocus={() => setShowEmojiPicker(false)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-gray-100 placeholder-gray-400"
              />
              {!text.trim() ? (
                <button type="button" onClick={startRecording}
                  className="p-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 text-gray-500 hover:text-indigo-600 rounded-xl transition-all duration-150 active:scale-95 shrink-0">
                  <RiMicLine size={18} />
                </button>
              ) : (
                <button type="submit"
                  className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all duration-150 active:scale-95 shrink-0">
                  <RiSendPlaneFill size={18} />
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;
