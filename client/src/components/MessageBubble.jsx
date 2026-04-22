import { useState, useRef } from "react";
import { format } from "date-fns";
import { RiReplyLine, RiEditLine, RiDeleteBinLine, RiMoreLine, RiCheckDoubleLine, RiCheckLine, RiMicLine } from "react-icons/ri";
import useChatStore from "../store/chatStore";
import useAuthStore from "../store/authStore";

const EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🔥"];

const AudioPlayer = ({ src, isMine }) => {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);

  const toggle = () => {
    if (playing) { audioRef.current.pause(); setPlaying(false); }
    else { audioRef.current.play(); setPlaying(true); }
  };

  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  return (
    <div className="flex items-center gap-2 min-w-[180px]">
      <audio
        ref={audioRef}
        src={src}
        onTimeUpdate={() => setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100 || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current.duration)}
        onEnded={() => { setPlaying(false); setProgress(0); }}
      />
      <button onClick={toggle} className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isMine ? "bg-indigo-500" : "bg-indigo-100 dark:bg-indigo-900"}`}>
        {playing
          ? <span className={`text-xs font-bold ${isMine ? "text-white" : "text-indigo-600"}`}>⏸</span>
          : <RiMicLine size={14} className={isMine ? "text-white" : "text-indigo-600"} />
        }
      </button>
      <div className="flex-1">
        <div className={`h-1 rounded-full ${isMine ? "bg-indigo-400" : "bg-gray-200 dark:bg-gray-600"}`}>
          <div className="h-1 bg-indigo-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
        <p className={`text-[10px] mt-0.5 ${isMine ? "text-indigo-200" : "text-gray-400"}`}>{fmt(duration)}</p>
      </div>
    </div>
  );
};

const ReplyPreview = ({ replyTo, isMine }) => {
  if (!replyTo) return null;
  return (
    <div className={`text-xs px-2 py-1.5 rounded-lg mb-1.5 border-l-2 border-indigo-400 ${isMine ? "bg-indigo-500/40" : "bg-gray-100 dark:bg-gray-700"}`}>
      <p className={`font-medium mb-0.5 ${isMine ? "text-indigo-200" : "text-indigo-500"}`}>Reply</p>
      <p className={`truncate ${isMine ? "text-indigo-100" : "text-gray-500 dark:text-gray-400"}`}>
        {replyTo.deleted ? "🚫 Deleted message" : replyTo.audioUrl ? "🎤 Voice message" : replyTo.message}
      </p>
    </div>
  );
};

const MessageBubble = ({ message, isMine, onReply }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(message.message);
  const { deleteMessage, editMessage, reactToMessage } = useChatStore();
  const { user } = useAuthStore();

  const time = message.createdAt ? format(new Date(message.createdAt), "HH:mm") : "";
  const isRead = message.readBy?.length > 0 || message._read;

  const grouped = message.reactions?.reduce((acc, r) => {
    acc[r.emoji] = (acc[r.emoji] || 0) + 1;
    return acc;
  }, {});

  const myReaction = message.reactions?.find((r) => r.userId === user._id || r.userId?._id === user._id)?.emoji;

  const handleEdit = async () => {
    if (editText.trim() && editText !== message.message) {
      await editMessage(message._id, editText.trim());
    }
    setEditing(false);
  };

  if (message.deleted) {
    return (
      <div className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
        <div className={`px-4 py-2 rounded-2xl text-xs italic opacity-50 border ${isMine ? "border-indigo-300 text-indigo-300" : "border-gray-300 dark:border-gray-600 text-gray-400"}`}>
          🚫 Message deleted
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isMine ? "justify-end" : "justify-start"} group animate-slide-up`}>
      <div className="relative max-w-[70%]">
        {/* Hover actions */}
        <div className={`absolute top-0 ${isMine ? "left-0 -translate-x-full pr-1" : "right-0 translate-x-full pl-1"} hidden group-hover:flex items-center gap-0.5 z-10`}>
          <button onClick={() => setShowEmoji(!showEmoji)} className="p-1 rounded-lg bg-white dark:bg-gray-800 shadow text-gray-500 hover:text-indigo-500 border border-gray-100 dark:border-gray-700">
            😊
          </button>
          <button onClick={() => { onReply(message); setShowMenu(false); }} className="p-1 rounded-lg bg-white dark:bg-gray-800 shadow text-gray-500 hover:text-indigo-500 border border-gray-100 dark:border-gray-700">
            <RiReplyLine size={14} />
          </button>
          {isMine && (
            <button onClick={() => setShowMenu(!showMenu)} className="p-1 rounded-lg bg-white dark:bg-gray-800 shadow text-gray-500 hover:text-indigo-500 border border-gray-100 dark:border-gray-700">
              <RiMoreLine size={14} />
            </button>
          )}
        </div>

        {/* Emoji picker */}
        {showEmoji && (
          <div className={`absolute ${isMine ? "right-0" : "left-0"} -top-10 flex gap-1 bg-white dark:bg-gray-800 rounded-full px-2 py-1 shadow-lg border border-gray-100 dark:border-gray-700 z-20`}>
            {EMOJIS.map((e) => (
              <button key={e} onClick={() => { reactToMessage(message._id, e); setShowEmoji(false); }}
                className={`text-lg hover:scale-125 transition-transform ${myReaction === e ? "opacity-100" : "opacity-70 hover:opacity-100"}`}>
                {e}
              </button>
            ))}
          </div>
        )}

        {/* Context menu */}
        {showMenu && isMine && (
          <div className={`absolute ${isMine ? "right-0" : "left-0"} top-8 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-20 overflow-hidden min-w-[130px]`}>
            {!message.audioUrl && (
              <button onClick={() => { setEditing(true); setShowMenu(false); }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300">
                <RiEditLine size={14} /> Edit
              </button>
            )}
            <button onClick={() => { deleteMessage(message._id); setShowMenu(false); }}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500">
              <RiDeleteBinLine size={14} /> Delete
            </button>
          </div>
        )}

        {/* Bubble */}
        <div
          className={`px-4 py-2.5 rounded-2xl shadow-sm cursor-pointer
            ${isMine ? "bg-indigo-600 text-white rounded-br-sm" : "bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-bl-sm border border-gray-100 dark:border-gray-700"}`}
          onClick={() => { setShowMenu(false); setShowEmoji(false); }}
        >
          <ReplyPreview replyTo={message.replyTo} isMine={isMine} />

          {editing ? (
            <div className="flex gap-1">
              <input
                autoFocus
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleEdit(); if (e.key === "Escape") setEditing(false); }}
                className="flex-1 bg-indigo-500 text-white text-sm rounded px-2 py-0.5 outline-none border border-indigo-300 min-w-0"
              />
              <button onClick={handleEdit} className="text-xs text-indigo-200 hover:text-white px-1">✓</button>
              <button onClick={() => setEditing(false)} className="text-xs text-indigo-200 hover:text-white px-1">✕</button>
            </div>
          ) : message.audioUrl ? (
            <AudioPlayer src={message.audioUrl} isMine={isMine} />
          ) : (
            <p className="text-sm leading-relaxed break-words">{message.message}</p>
          )}

          <div className={`flex items-center justify-end gap-1 mt-1`}>
            {message.edited && <span className={`text-[10px] ${isMine ? "text-indigo-200" : "text-gray-400"}`}>edited</span>}
            <span className={`text-[10px] ${isMine ? "text-indigo-200" : "text-gray-400"}`}>{time}</span>
            {isMine && (
              isRead
                ? <RiCheckDoubleLine size={12} className="text-blue-300" />
                : <RiCheckLine size={12} className={isMine ? "text-indigo-300" : "text-gray-400"} />
            )}
          </div>
        </div>

        {/* Reactions */}
        {grouped && Object.keys(grouped).length > 0 && (
          <div className={`flex flex-wrap gap-0.5 mt-1 ${isMine ? "justify-end" : "justify-start"}`}>
            {Object.entries(grouped).map(([emoji, count]) => (
              <button key={emoji} onClick={() => reactToMessage(message._id, emoji)}
                className={`text-xs px-1.5 py-0.5 rounded-full border transition-all
                  ${myReaction === emoji
                    ? "bg-indigo-100 dark:bg-indigo-900/40 border-indigo-300 dark:border-indigo-600"
                    : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  }`}>
                {emoji} {count > 1 && <span className="text-gray-500 dark:text-gray-400">{count}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
