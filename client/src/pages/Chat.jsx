import { useState } from "react";
import useChatStore from "../store/chatStore";
import useSocket from "../hooks/useSocket";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";

const Chat = () => {
  const { selectUser } = useChatStore();
  const [showChat, setShowChat] = useState(false);
  useSocket();

  const handleSelectUser = (user) => {
    selectUser(user);
    setShowChat(true);
  };

  const handleBack = () => setShowChat(false);

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Sidebar - hidden on mobile when chat is open */}
      <div className={`${showChat ? "hidden" : "flex"} md:flex w-full md:w-80 lg:w-96 shrink-0 flex-col`}>
        <Sidebar onSelectUser={handleSelectUser} />
      </div>

      {/* Chat window - hidden on mobile when sidebar is shown */}
      <div className={`${showChat ? "flex" : "hidden"} md:flex flex-1 flex-col min-w-0`}>
        <ChatWindow onBack={handleBack} />
      </div>
    </div>
  );
};

export default Chat;
