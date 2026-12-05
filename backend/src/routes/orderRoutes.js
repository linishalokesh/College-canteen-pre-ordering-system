
import express from "express";

import {
    createOrder,
    getOrders,
    getOrderById,
    getUserOrders,
    updateOrderStatus
} from "../controllers/orderController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Students can place orders.
router.post("/", protect, authorize("student"), createOrder);

// Canteen and Admin can view all orders.
router.get("/", protect, authorize("canteen", "admin"), getOrders);

// Authenticated users can view order history.
// Controller ensures students can only view their own.
router.get("/user/:userId", protect, getUserOrders);

// Students can view their own individual orders.
// Canteen and Admin can view any order.
router.get("/:id", protect, getOrderById);

// Only Canteen and Admin can update order status.
router.patch(
    "/:id/status",
    protect,
    authorize("canteen", "admin"),
    updateOrderStatus
);

export default router;
