
import express from "express";

import {
    getFoods,
    getFoodById,
    addFood,
    updateFood,
    deleteFood,
    updateFoodAvailability
} from "../controllers/foodController.js";

const router = express.Router();

router.get("/", getFoods);
router.get("/:id", getFoodById);
router.post("/", addFood);
router.put("/:id", updateFood);
router.delete("/:id", deleteFood);
router.patch("/:id/availability", updateFoodAvailability);

export default router;
