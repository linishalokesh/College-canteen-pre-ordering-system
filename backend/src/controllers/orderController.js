
import pool from "../config/db.js";

// PLACE A NEW ORDER (STUDENT ONLY)
export const createOrder = async (req, res) => {
    const { items } = req.body;
    let connection;

    try {
        // Get user ID from the verified JWT, not the request body.
        const userId = req.user.id;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Order items are required"
            });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const foodId = Number(item.food_id);
            const quantity = Number(item.quantity);

            if (
                !Number.isInteger(foodId) ||
                foodId <= 0 ||
                !Number.isInteger(quantity) ||
                quantity <= 0
            ) {
                throw new Error("Each item must have a valid food ID and quantity");
            }

            const [foods] = await connection.query(
                "SELECT food_id, price, availability FROM foods WHERE food_id = ?",
                [foodId]
            );

            if (foods.length === 0) {
                throw new Error(`Food ID ${foodId} not found`);
            }

            if (!foods[0].availability) {
                throw new Error(`Food ID ${foodId} is unavailable`);
            }

            const price = Number(foods[0].price);
            totalAmount += price * quantity;

            orderItems.push({
                food_id: foods[0].food_id,
                quantity,
                price
            });
        }

        const [orderResult] = await connection.query(
            "INSERT INTO orders (user_id, total_amount) VALUES (?, ?)",
            [userId, totalAmount]
        );

        const orderId = orderResult.insertId;

        for (const item of orderItems) {
            await connection.query(
                `INSERT INTO order_items
                 (order_id, food_id, quantity, price)
                 VALUES (?, ?, ?, ?)`,
                [orderId, item.food_id, item.quantity, item.price]
            );
        }

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order_id: orderId,
            total_amount: totalAmount
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Create order error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    } finally {
        if (connection) connection.release();
    }
};


// VIEW ALL ORDERS (CANTEEN AND ADMIN)
export const getOrders = async (req, res) => {
    try {
        const [orders] = await pool.query(
            `SELECT o.*, u.name AS student_name
             FROM orders o
             JOIN users u ON o.user_id = u.user_id
             ORDER BY o.order_date DESC`
        );

        if (orders.length === 0) {
            return res.json({
                success: true,
                orders: []
            });
        }

        const orderIds = orders.map(order => order.order_id);
        const placeholders = orderIds.map(() => "?").join(",");

        const [items] = await pool.query(
            `SELECT
                oi.order_id,
                oi.food_id,
                oi.quantity,
                oi.price,
                f.food_name
             FROM order_items oi
             JOIN foods f ON oi.food_id = f.food_id
             WHERE oi.order_id IN (${placeholders})`,
            orderIds
        );

        const itemsByOrder = {};

        for (const item of items) {
            if (!itemsByOrder[item.order_id]) {
                itemsByOrder[item.order_id] = [];
            }

            itemsByOrder[item.order_id].push({
                food_id: item.food_id,
                food_name: item.food_name,
                quantity: item.quantity,
                price: Number(item.price)
            });
        }

        const ordersWithItems = orders.map(order => ({
            ...order,
            items: itemsByOrder[order.order_id] || []
        }));

        return res.json({
            success: true,
            orders: ordersWithItems
        });

    } catch (error) {
        console.error("Get orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve orders"
        });
    }
};


// VIEW A SPECIFIC ORDER
export const getOrderById = async (req, res) => {
    try {
        const [orders] = await pool.query(
            `SELECT o.*, u.name AS student_name
             FROM orders o
             JOIN users u ON o.user_id = u.user_id
             WHERE o.order_id = ?`,
            [req.params.id]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const order = orders[0];

        // Students can only view their own orders.
        if (
            req.user.role === "student" &&
            Number(order.user_id) !== Number(req.user.id)
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view this order"
            });
        }

        const [items] = await pool.query(
            `SELECT oi.*, f.food_name
             FROM order_items oi
             JOIN foods f ON oi.food_id = f.food_id
             WHERE oi.order_id = ?`,
            [req.params.id]
        );

        return res.json({
            success: true,
            order,
            items
        });

    } catch (error) {
        console.error("Get order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve order"
        });
    }
};


// VIEW ORDERS OF A PARTICULAR STUDENT
export const getUserOrders = async (req, res) => {
    try {
        const requestedUserId = Number(req.params.userId);

        if (!Number.isInteger(requestedUserId) || requestedUserId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        // Students can only view their own order history.
        if (
            req.user.role === "student" &&
            requestedUserId !== Number(req.user.id)
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view these orders"
            });
        }

        const [orders] = await pool.query(
            `SELECT * FROM orders
             WHERE user_id = ?
             ORDER BY order_date DESC`,
            [requestedUserId]
        );

        return res.json({
            success: true,
            orders
        });

    } catch (error) {
        console.error("Get user orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve user orders"
        });
    }
};


// UPDATE ORDER STATUS (CANTEEN AND ADMIN)
export const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "pending",
            "accepted",
            "preparing",
            "ready",
            "completed",
            "cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        const [result] = await pool.query(
            "UPDATE orders SET status = ? WHERE order_id = ?",
            [status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.json({
            success: true,
            message: "Order status updated successfully"
        });

    } catch (error) {
        console.error("Update order status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update order status"
        });
    }
};
