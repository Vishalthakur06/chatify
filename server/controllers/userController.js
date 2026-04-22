import User from "../models/User.js";

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, bio, status } = req.body;
    const updates = {};
    if (name?.trim()) updates.name = name.trim();
    if (bio !== undefined) updates.bio = bio.slice(0, 150);
    if (status !== undefined) updates.status = status.slice(0, 100);

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateAvatar = async (req, res) => {
  try {
    const { avatar } = req.body; // base64 data URL
    if (!avatar) return res.status(400).json({ message: "Avatar required" });
    // Limit size ~1MB base64
    if (avatar.length > 7000000) return res.status(400).json({ message: "Image too large (max 5MB)" });
    const user = await User.findByIdAndUpdate(req.user._id, { avatar }, { new: true }).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const blockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(req.user._id);
    const isBlocked = user.blockedUsers.includes(userId);
    if (isBlocked) {
      user.blockedUsers = user.blockedUsers.filter((id) => id.toString() !== userId);
    } else {
      user.blockedUsers.push(userId);
    }
    await user.save();
    res.json({ blocked: !isBlocked, blockedUsers: user.blockedUsers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateLastSeen = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { lastSeen: new Date() });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select("-password -blockedUsers");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
