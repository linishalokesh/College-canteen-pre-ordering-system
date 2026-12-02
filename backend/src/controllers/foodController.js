
import pool from "../config/db.js";

// GET all food items
export const getFoods = async (req, res) => {
    try {
        const [foods] = await pool.query(
            `SELECT f.*, c.category_name
             FROM foods f
             LEFT JOIN categories c ON f.category_id = c.category_id`
        );

        res.json({ success: true, foods });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET one food item
export const getFoodById = async (req, res) => {
    try {
        const [foods] = await pool.query(
            "SELECT * FROM foods WHERE food_id = ?",
            [req.params.id]
        );

        if (foods.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found"
            });
        }

        res.json({ success: true, food: foods[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ADD food item
export const addFood = async (req, res) => {
    try {
        const { food_name, description, price, image, category_id } = req.body;

        if (!food_name || price === undefined || Number(price) < 0) {
            return res.status(400).json({
                success: false,
                message: "Food name and a valid price are required"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO foods
             (food_name, description, price, image, category_id)
             VALUES (?, ?, ?, ?, ?)`,
            [food_name, description || null, price, image || null, category_id || null]
        );

        res.status(201).json({
            success: true,
            message: "Food item added successfully",
            food_id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// UPDATE food item
export const updateFood = async (req, res) => {
    try {
        const { food_name, description, price, image, category_id } = req.body;

        const [result] = await pool.query(
            `UPDATE foods
             SET food_name = ?, description = ?, price = ?,
                 image = ?, category_id = ?
             WHERE food_id = ?`,
            [
                food_name,
                description || null,
                price,
                image || null,
                category_id || null,
                req.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found"
            });
        }

        res.json({ success: true, message: "Food item updated successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE food item
export const deleteFood = async (req, res) => {
    try {
        const [result] = await pool.query(
            "DELETE FROM foods WHERE food_id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found"
            });
        }

        res.json({ success: true, message: "Food item deleted successfully" });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not delete food item. It may be linked to an existing order."
        });
    }
};

// CHANGE food availability
export const updateFoodAvailability = async (req, res) => {
    try {
        const { availability } = req.body;

        if (typeof availability !== "boolean" && availability !== 0 && availability !== 1) {
            return res.status(400).json({
                success: false,
                message: "Availability must be true or false"
            });
        }

        const [result] = await pool.query(
            "UPDATE foods SET availability = ? WHERE food_id = ?",
            [availability, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found"
            });
        }

        res.json({
            success: true,
            message: "Food availability updated successfully"
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
