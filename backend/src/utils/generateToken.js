
import jwt from "jsonwebtoken";

const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    const userId = user.id ?? user.user_id;

    if (!userId) {
        throw new Error("User ID is required to generate a token");
    }

    return jwt.sign(
        {
            id: userId,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
            algorithm: "HS256"
        }
    );
};

export default generateToken;
