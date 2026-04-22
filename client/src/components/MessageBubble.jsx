import { format } from "date-fns";

const MessageBubble = ({ message, isMine }) => {
  const time = message.createdAt ? format(new Date(message.createdAt), "HH:mm") : "";

  return (
    <div className={`flex ${isMine ? "justify-end" : "justify-start"} animate-slide-up`}>
      <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl shadow-sm
        ${isMine
          ? "bg-indigo-600 text-white rounded-br-sm"
          : "bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-bl-sm border border-gray-100 dark:border-gray-700"
        }`}
      >
        <p className="text-sm leading-relaxed break-words">{message.message}</p>
        <p className={`text-[10px] mt-1 text-right ${isMine ? "text-indigo-200" : "text-gray-400"}`}>{time}</p>
      </div>
    </div>
  );
};

export default MessageBubble;
