import express from "express";
import {
  getMessages, sendMessage, getUsers,
  deleteMessage, editMessage, reactToMessage, markRead,
} from "../controllers/messageController.js";
import protect from "../middleware/auth.js";

const router = express.Router();

router.get("/users", protect, getUsers);
router.get("/:userId", protect, getMessages);
router.post("/", protect, sendMessage);
router.delete("/:id", protect, deleteMessage);
router.put("/:id", protect, editMessage);
router.post("/:id/react", protect, reactToMessage);
router.post("/read", protect, markRead);

export default router;
