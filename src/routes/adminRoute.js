import express from "express";
import { authMiddleware, authRoles } from "../middleware/authMiddleware.js";
import { listAllTasks } from "../controllers/taskController.js";
const router = express.Router();

router.get("/admin-test", authMiddleware, authRoles("admin"), (req, res) => {
    res.json({ message: "Welcome admin" });
});

router.get("/tasks", authMiddleware, authRoles("admin"), listAllTasks);

export default router;