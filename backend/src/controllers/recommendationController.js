
import pool from "../config/db.js";

// GET PERSONALIZED FOOD RECOMMENDATIONS
export const getRecommendations = async (req, res) => {
    try {
        const userId = Number(req.user.id);

        // Find the student's most frequently ordered categories.
        const [preferredCategories] = await pool.query(
            `SELECT
                f.category_id,
                COUNT(*) AS order_count
             FROM orders o
             JOIN order_items oi ON o.order_id = oi.order_id
             JOIN foods f ON oi.food_id = f.food_id
             WHERE o.user_id = ?
               AND o.status != 'cancelled'
               AND f.category_id IS NOT NULL
             GROUP BY f.category_id
             ORDER BY order_count DESC
             LIMIT 3`,
            [userId]
        );

        let recommendations = [];

        // If the student has order history, recommend foods
        // from their preferred categories.
        if (preferredCategories.length > 0) {
            const categoryIds = preferredCategories.map(
                category => category.category_id
            );

            const placeholders = categoryIds.map(() => "?").join(",");

            const [foods] = await pool.query(
                `SELECT
                    f.*,
                    c.category_name,
                    COUNT(oi.food_id) AS popularity
                 FROM foods f
                 LEFT JOIN categories c
                    ON f.category_id = c.category_id
                 LEFT JOIN order_items oi
                    ON f.food_id = oi.food_id
                 LEFT JOIN orders o
                    ON oi.order_id = o.order_id
                    AND o.status != 'cancelled'
                 WHERE f.availability = 1
                   AND f.category_id IN (${placeholders})
                 GROUP BY f.food_id
                 ORDER BY popularity DESC
                 LIMIT 3`,
                categoryIds
            );

            recommendations = foods;
        }

        // For new students, recommend the most popular
        // available foods across the canteen.
        if (recommendations.length < 3) {
            const existingIds = recommendations.map(
                food => food.food_id
            );

            let query = `
                SELECT
                    f.*,
                    c.category_name,
                    COUNT(oi.food_id) AS popularity
                FROM foods f
                LEFT JOIN categories c
                    ON f.category_id = c.category_id
                LEFT JOIN order_items oi
                    ON f.food_id = oi.food_id
                LEFT JOIN orders o
                    ON oi.order_id = o.order_id
                    AND o.status != 'cancelled'
                WHERE f.availability = 1
            `;

            const params = [];

            if (existingIds.length > 0) {
                query += ` AND f.food_id NOT IN (${existingIds.map(() => "?").join(",")})`;
                params.push(...existingIds);
            }

            query += `
                GROUP BY f.food_id
                ORDER BY popularity DESC
                LIMIT ?
            `;

            params.push(3 - recommendations.length);

            const [popularFoods] = await pool.query(query, params);

            recommendations = [
                ...recommendations,
                ...popularFoods
            ];
        }

        return res.json({
            success: true,
            recommendations
        });

    } catch (error) {
        console.error("Recommendation error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not generate recommendations"
        });
    }
};
