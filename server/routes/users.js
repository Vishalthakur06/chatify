import express from "express";
import { getProfile, updateProfile, updateAvatar, blockUser, updateLastSeen, getUserProfile } from "../controllers/userController.js";
import protect from "../middleware/auth.js";

const router = express.Router();

router.get("/me", protect, getProfile);
router.put("/me", protect, updateProfile);
router.put("/me/avatar", protect, updateAvatar);
router.put("/lastseen", protect, updateLastSeen);
router.post("/block/:userId", protect, blockUser);
router.get("/:userId", protect, getUserProfile);

export default router;
