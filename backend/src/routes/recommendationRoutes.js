
import express from "express";
import { getRecommendations } from "../controllers/recommendationController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
    "/:userId",
    protect,
    authorize("student"),
    (req, res, next) => {
        if (Number(req.params.userId) !== Number(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "You cannot access another student's recommendations"
            });
        }

        next();
    },
    getRecommendations
);

export default router;

