import express from "express";
import { getMessages, sendMessage, getUsers } from "../controllers/messageController.js";
import protect from "../middleware/auth.js";

const router = express.Router();

router.get("/users", protect, getUsers);
router.get("/:userId", protect, getMessages);
router.post("/", protect, sendMessage);

export default router;
