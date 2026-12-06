
import express from "express";
import { getDemandInsights } from "../controllers/demandController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
    "/",
    protect,
    authorize("admin", "canteen"),
    getDemandInsights
);

export default router;
