import { useState, useRef } from "react";
import { RiCloseLine, RiCameraLine, RiCheckLine } from "react-icons/ri";
import useAuthStore from "../store/authStore";
import useProfileStore from "../store/profileStore";
import Avatar from "./Avatar";
import Spinner from "./Spinner";

const STATUS_PRESETS = [
  "Hey there! I am using Chatify",
  "Available",
  "Busy",
  "At work",
  "In a meeting",
  "Do not disturb",
];

const ProfileModal = ({ onClose }) => {
  const { user } = useAuthStore();
  const { updateProfile, updateAvatar, updateStatus, loading } = useProfileStore();

  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [status, setStatus] = useState(user?.status || STATUS_PRESETS[0]);
  const [customStatus, setCustomStatus] = useState(
    STATUS_PRESETS.includes(user?.status) ? "" : user?.status || ""
  );
  const [preview, setPreview] = useState(user?.avatar || "");
  const [avatarData, setAvatarData] = useState(null);
  const [tab, setTab] = useState("profile"); // profile | status
  const fileRef = useRef();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return alert("Image must be under 5MB");
    const reader = new FileReader();
    reader.onloadend = () => { setPreview(reader.result); setAvatarData(reader.result); };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    const profileChanged = name !== user?.name || bio !== (user?.bio || "");
    const finalStatus = customStatus.trim() || status;
    const statusChanged = finalStatus !== (user?.status || STATUS_PRESETS[0]);

    if (avatarData) await updateAvatar(avatarData);
    if (profileChanged) await updateProfile({ name, bio });
    if (statusChanged) await updateStatus(finalStatus);
    if (!loading) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4 animate-fade-in">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-semibold text-lg">My Profile</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">
            <RiCloseLine size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 dark:border-gray-800">
          {["profile", "status"].map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-2.5 text-sm font-medium capitalize transition-colors
                ${tab === t ? "text-indigo-600 border-b-2 border-indigo-600" : "text-gray-400 hover:text-gray-600"}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === "profile" ? (
            <div className="space-y-5">
              {/* Avatar */}
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  <Avatar name={name} avatar={preview} size="lg" />
                  <button onClick={() => fileRef.current.click()}
                    className="absolute bottom-0 right-0 w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-colors">
                    <RiCameraLine size={13} className="text-white" />
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </div>
                <p className="text-xs text-gray-400">Click camera to change photo (max 5MB)</p>
              </div>

              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="Your name"
                  maxLength={50}
                />
              </div>

              {/* Bio */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                  Bio <span className="normal-case text-gray-400">({bio.length}/150)</span>
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="input-field resize-none"
                  placeholder="Write something about yourself..."
                  rows={3}
                  maxLength={150}
                />
              </div>

              {/* Email (readonly) */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Email</label>
                <input value={user?.email} disabled className="input-field opacity-50 cursor-not-allowed" />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">Choose a preset or write your own status</p>
              <div className="space-y-2">
                {STATUS_PRESETS.map((s) => (
                  <button key={s} onClick={() => { setStatus(s); setCustomStatus(""); }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm text-left transition-all
                      ${status === s && !customStatus
                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600"
                        : "border-gray-200 dark:border-gray-700 hover:border-indigo-300 text-gray-700 dark:text-gray-300"
                      }`}>
                    {s}
                    {status === s && !customStatus && <RiCheckLine size={16} className="text-indigo-500" />}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Custom status</label>
                <input
                  value={customStatus}
                  onChange={(e) => setCustomStatus(e.target.value)}
                  className="input-field"
                  placeholder="Type a custom status..."
                  maxLength={100}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 pb-6">
          <button onClick={handleSave} disabled={loading || !name.trim()} className="btn-primary flex items-center justify-center gap-2">
            {loading ? <Spinner size="sm" /> : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
