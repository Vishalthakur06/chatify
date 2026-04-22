import { useEffect, useState } from "react";
import { RiSearchLine, RiLogoutBoxLine, RiMoonLine, RiSunLine, RiUserLine, RiBellLine } from "react-icons/ri";
import { formatDistanceToNow } from "date-fns";
import useChatStore from "../store/chatStore";
import useAuthStore from "../store/authStore";
import useThemeStore from "../store/themeStore";
import useProfileStore from "../store/profileStore";
import useNotificationStore from "../store/notificationStore";
import Avatar from "./Avatar";
import Spinner from "./Spinner";
import ProfileModal from "./ProfileModal";

const Sidebar = ({ onSelectUser }) => {
  const { users, fetchUsers, selectedUser, onlineUsers, userLastSeen, userStatuses, loadingUsers } = useChatStore();
  const { user, logout } = useAuthStore();
  const { isDark, toggle } = useThemeStore();
  const { blockedUsers, fetchBlockedUsers } = useProfileStore();
  const { unreadCount, initSound, requestPermission } = useNotificationStore();
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => { fetchUsers(); fetchBlockedUsers(); initSound(); requestPermission(); }, []);

  const getLastSeen = (userId) => {
    const time = userLastSeen[userId];
    if (!time) return null;
    try {
      return formatDistanceToNow(new Date(time), { addSuffix: true });
    } catch {
      return null;
    }
  };

  return (
    <>
      <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center">
                <span className="text-white text-sm font-bold">C</span>
              </div>
              <span className="font-bold text-lg text-indigo-600">Chatify</span>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setShowProfile(true)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400">
                <RiUserLine size={18} />
              </button>
              <button onClick={toggle} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400">
                {isDark ? <RiSunLine size={18} /> : <RiMoonLine size={18} />}
              </button>
              <button onClick={logout} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400">
                <RiLogoutBoxLine size={18} />
              </button>
            </div>
          </div>

          {/* Current user */}
          <button onClick={() => setShowProfile(true)} className="w-full flex items-center gap-2 p-2 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors">
            <Avatar name={user?.name} avatar={user?.avatar} size="sm" online={true} />
            <div className="min-w-0 flex-1 text-left">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.status || "Hey there!"}</p>
            </div>
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-xl">
            <RiSearchLine className="text-gray-400 shrink-0" size={16} />
            <span className="text-sm text-gray-400">Search users...</span>
          </div>
        </div>

        {/* Online count */}
        <div className="px-4 pb-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Users · {onlineUsers.length} online
          </p>
        </div>

        {/* Users list */}
        <div className="flex-1 overflow-y-auto px-2">
          {loadingUsers ? (
            <div className="flex justify-center py-8"><Spinner /></div>
          ) : users.length === 0 ? (
            <p className="text-center text-sm text-gray-400 py-8">No users found</p>
          ) : (
            users.map((u) => {
              const isOnline = onlineUsers.includes(u._id);
              const isSelected = selectedUser?._id === u._id;
              const isBlocked = blockedUsers.includes(u._id);
              const lastSeen = getLastSeen(u._id);
              const status = userStatuses[u._id] || u.status;

              return (
                <button
                  key={u._id}
                  onClick={() => onSelectUser(u)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl mb-1 transition-all duration-150 text-left relative
                    ${isSelected
                      ? "bg-indigo-600 text-white"
                      : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                    }`}
                >
                  <Avatar name={u.name} avatar={u.avatar} size="md" online={isOnline} />
                  <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                      <p className={`text-sm font-medium truncate ${isSelected ? "text-white" : ""}`}>{u.name}</p>
                      {unreadCount[u._id] > 0 && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-red-500 text-white font-bold">
                          {unreadCount[u._id]}
                        </span>
                      )}
                      {isBlocked && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
                          Blocked
                        </span>
                      )}
                    </div>
                    <p className={`text-xs truncate ${isSelected ? "text-indigo-200" : "text-gray-400"}`}>
                      {isOnline
                        ? status || "Online"
                        : lastSeen || "Offline"
                      }
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </>
  );
};

export default Sidebar;
