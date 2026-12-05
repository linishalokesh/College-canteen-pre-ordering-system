
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

// Authenticate user using JWT and verify the account in MySQL
export const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token required"
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token required"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        const [rows] = await pool.execute(
            `SELECT user_id, name, email, role
             FROM users
             WHERE user_id = ?
             LIMIT 1`,
            [decoded.id]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "User account no longer exists"
            });
        }

        const user = rows[0];

        // Always use the current role stored in MySQL.
        req.user = {
            id: user.user_id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();

    } catch (error) {
        if (error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError") {
            return res.status(401).json({
                success: false,
                message: error.name === "TokenExpiredError"
                    ? "Token has expired"
                    : "Invalid authentication token"
            });
        }

        console.error("Authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Authentication service error"
        });
    }
};


// Authorize user based on their current database role
export const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        console.log("AUTHORIZATION CHECK:", {
  userId: req.user.id,
  role: req.user.role,
  allowedRoles: allowedRoles
});

if (!allowedRoles.includes(req.user.role)) {
  return res.status(403).json({
    success: false,
    message: "You are not authorized to access this resource"
  });
}

        next();
    };
    
};
