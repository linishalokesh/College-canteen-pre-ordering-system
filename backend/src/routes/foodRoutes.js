
import express from "express";

import {
    getFoods,
    getFoodById,
    addFood,
    updateFood,
    deleteFood,
    updateFoodAvailability
} from "../controllers/foodController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getFoods);
router.get("/:id", getFoodById);

// Admin and Canteen routes
router.post("/", protect, authorize("admin", "canteen"), addFood);
router.put("/:id", protect, authorize("admin", "canteen"), updateFood);
router.delete("/:id", protect, authorize("admin", "canteen"), deleteFood);
router.patch(
    "/:id/availability",
    protect,
    authorize("admin", "canteen"),
    updateFoodAvailability
);

export default router;
