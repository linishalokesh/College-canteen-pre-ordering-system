
import pool from "../config/db.js";

export const getDemandInsights = async (req, res) => {
    try {
        // Historical demand from all completed orders
        const [foodDemand] = await pool.query(`
            SELECT
                f.food_id,
                f.food_name,
                f.price,
                f.availability,
                c.category_name,
                COALESCE(h.total_sold, 0) AS total_sold,
                COALESCE(h.total_orders, 0) AS total_orders
            FROM foods f
            LEFT JOIN categories c
                ON f.category_id = c.category_id
            LEFT JOIN (
                SELECT
                    oi.food_id,
                    SUM(oi.quantity) AS total_sold,
                    COUNT(DISTINCT o.order_id) AS total_orders
                FROM orders o
                JOIN order_items oi
                    ON o.order_id = oi.order_id
                WHERE LOWER(o.status) = 'completed'
                GROUP BY oi.food_id
            ) h ON f.food_id = h.food_id
            ORDER BY total_sold DESC
        `);

        // Demand during the last 7 days
        const [recentDemand] = await pool.query(`
            SELECT
                oi.food_id,
                SUM(oi.quantity) AS recent_sold
            FROM orders o
            JOIN order_items oi
                ON o.order_id = oi.order_id
            WHERE LOWER(o.status) = 'completed'
              AND o.order_date >= DATE_SUB(NOW(), INTERVAL 7 DAY)
            GROUP BY oi.food_id
        `);

        // Count days on which completed orders were placed
        const [activeDaysResult] = await pool.query(`
            SELECT COUNT(DISTINCT DATE(order_date)) AS active_days
            FROM orders
            WHERE LOWER(status) = 'completed'
              AND order_date >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        `);

        const activeDays = Number(activeDaysResult[0].active_days) || 0;

        const recentMap = {};

        recentDemand.forEach(item => {
            recentMap[item.food_id] = Number(item.recent_sold);
        });

        const insights = foodDemand.map(food => {
            const recentSold = recentMap[food.food_id] || 0;

            const predictedDemand = activeDays > 0
                ? Math.ceil(recentSold / activeDays)
                : null;

            return {
                food_id: food.food_id,
                food_name: food.food_name,
                category_name: food.category_name || "Uncategorized",
                price: Number(food.price),
                availability: Boolean(food.availability),
                total_sold: Number(food.total_sold),
                total_orders: Number(food.total_orders),
                recent_sold: recentSold,
                predicted_demand: predictedDemand
            };
        });

        const popularFoods = [...insights]
            .sort((a, b) => b.total_sold - a.total_sold)
            .slice(0, 5);

        const totalPortionsSold = insights.reduce(
            (sum, food) => sum + food.total_sold,
            0
        );

        const categoryMap = {};

        insights.forEach(food => {
            const category = food.category_name;

            categoryMap[category] =
                (categoryMap[category] || 0) + food.total_sold;
        });

        const categoryDemand = Object.entries(categoryMap)
            .map(([category_name, total_sold]) => ({
                category_name,
                total_sold
            }))
            .sort((a, b) => b.total_sold - a.total_sold);

        const predictedFoods = [...insights]
            .filter(food => food.predicted_demand !== null)
            .sort((a, b) => b.predicted_demand - a.predicted_demand);

        res.status(200).json({
            success: true,

            summary: {
                totalPortionsSold,
                totalFoodItems: insights.length,
                topFood: popularFoods[0] || null,
                activeDays,
                dataQuality: totalPortionsSold < 50
                    ? "Limited historical data"
                    : "More historical data available"
            },

            popularFoods,
            categoryDemand,
            foodDemand: insights,
            predictions: predictedFoods
        });

    } catch (error) {
        console.error("Demand insights error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch demand insights"
        });
    }
};
