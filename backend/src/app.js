import recommendationRoutes from "./routes/recommendationRoutes.js";
import express from "express";
import cors from "cors";
import demandRoutes from "./routes/demandRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import foodRoutes from "./routes/foodRoutes.js";
import pool from "./config/db.js";

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// API routes
app.use("/api/foods", foodRoutes);
app.use("/api/demand", demandRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/recommendations", recommendationRoutes);
// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to Grabbit Backend!");
});

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Grabbit backend is running!"
    });
});

// Database connection test
app.get("/api/db-test", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT DATABASE() AS database_name"
        );

        res.status(200).json({
            success: true,
            message: "MySQL connected successfully!",
            database: rows[0].database_name
        });
    } catch (error) {
        console.error("Database connection error:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

export default app;
