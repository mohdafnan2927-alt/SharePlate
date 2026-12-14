const db = require("../db");

// Add food donation
const addFood = async (req, res) => {
    try {
        const {
            food_name,
            category,
            quantity,
            quantity_unit,
            description,
            expiry_time,
            pickup_address,
            latitude,
            longitude
        } = req.body;

        if (!food_name || !category || !quantity || !quantity_unit || !expiry_time || !pickup_address) {
            return res.status(400).json({ message: "Required fields missing" });
        }

        const [result] = await db.query(
            `INSERT INTO food_donations
            (donor_id, food_name, category, quantity, quantity_unit,
            description, expiry_time, pickup_address, latitude, longitude)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.user.user_id,
                food_name,
                category,
                quantity,
                quantity_unit,
                description || null,
                expiry_time,
                pickup_address,
                latitude || null,
                longitude || null
            ]
        );

        res.status(201).json({
            message: "Food donation added successfully",
            food_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to add donation" });
    }
};

// Get donor's donations
const getMyFoods = async (req, res) => {
    try {
        const [foods] = await db.query(
            "SELECT * FROM food_donations WHERE donor_id = ? ORDER BY created_at DESC",
            [req.user.user_id]
        );

        res.json(foods);

    } catch (error) {
        res.status(500).json({ message: "Failed to fetch donations" });
    }
};

// Get all available donations
const getAvailableFoods = async (req, res) => {
    try {
        const [foods] = await db.query(
            `SELECT f.*, u.name AS donor_name
             FROM food_donations f
             JOIN users u ON f.donor_id = u.user_id
             WHERE f.status = 'available'
             AND f.expiry_time > NOW()
             ORDER BY f.expiry_time ASC`
        );

        res.json(foods);

    } catch (error) {
        res.status(500).json({ message: "Failed to fetch available food" });
    }
};

module.exports = { addFood, getMyFoods, getAvailableFoods };