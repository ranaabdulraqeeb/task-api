import express from "express";
import { authMiddleware, authRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/admin-test", authMiddleware, authRoles("admin"), (req, res) => {
    res.json({ message: "Welcome admin" });
});

export default router;