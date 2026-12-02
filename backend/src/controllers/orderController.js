
import pool from "../config/db.js";

// PLACE A NEW ORDER
export const createOrder = async (req, res) => {
    const { user_id, items } = req.body;
    let connection;

    try {
        if (!user_id || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "User ID and order items are required"
            });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const quantity = Number(item.quantity);

            if (!Number.isInteger(quantity) || quantity <= 0) {
                throw new Error("Each item must have a valid quantity");
            }

            const [foods] = await connection.query(
                "SELECT food_id, price, availability FROM foods WHERE food_id = ?",
                [item.food_id]
            );

            if (foods.length === 0) {
                throw new Error(`Food ID ${item.food_id} not found`);
            }

            if (!foods[0].availability) {
                throw new Error(`${foods[0].food_id} is unavailable`);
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
            [user_id, totalAmount]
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

        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order_id: orderId,
            total_amount: totalAmount
        });

    } catch (error) {
        if (connection) await connection.rollback();

        res.status(400).json({
            success: false,
            message: error.message
        });
    } finally {
        if (connection) connection.release();
    }
};

// VIEW ALL ORDERS WITH THEIR FOOD ITEMS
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

        res.json({
            success: true,
            orders: ordersWithItems
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// VIEW A SPECIFIC ORDER WITH ITS ITEMS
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

        const [items] = await pool.query(
            `SELECT oi.*, f.food_name
             FROM order_items oi
             JOIN foods f ON oi.food_id = f.food_id
             WHERE oi.order_id = ?`,
            [req.params.id]
        );

        res.json({
            success: true,
            order: orders[0],
            items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// VIEW ORDERS OF A PARTICULAR STUDENT
export const getUserOrders = async (req, res) => {
    try {
        const [orders] = await pool.query(
            "SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC",
            [req.params.userId]
        );

        res.json({
            success: true,
            orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE ORDER STATUS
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

        res.json({
            success: true,
            message: "Order status updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
