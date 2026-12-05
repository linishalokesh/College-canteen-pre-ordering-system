
import express from "express";

import {
    register,
    login,
    getMe,
    getStudents
} from "../controllers/authController.js";

import {
    protect,
    authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);

// Admin can view all registered students.
router.get("/students", protect, authorize("admin"), getStudents);

export default router;
