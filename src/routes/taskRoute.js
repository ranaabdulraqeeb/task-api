import express from "express"
import { authMiddleware } from "../middleware/authMiddleware.js";
import { addTask, editTask, getTask, getTaskStats, listTasks, removeTask } from "../controllers/taskController.js";

const router = express.Router();

router.post("/", authMiddleware, addTask);
router.get("/stats", authMiddleware, getTaskStats)
router.get("/", authMiddleware, listTasks)
router.get("/:id", authMiddleware, getTask)
router.delete("/:id", authMiddleware, removeTask)
router.patch("/:id", authMiddleware, editTask)

export default router;