const Food = require("../models/Food");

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

        if (
            !food_name ||
            !category ||
            quantity === undefined ||
            quantity === null ||
            Number(quantity) <= 0 ||
            !quantity_unit ||
            !expiry_time ||
            !pickup_address
        ) {
            return res.status(400).json({
                message: "Required fields missing or invalid"
            });
        }

        const validCoordinates =
            latitude !== undefined &&
            longitude !== undefined &&
            latitude !== null &&
            longitude !== null &&
            latitude !== "" &&
            longitude !== "" &&
            Number.isFinite(Number(latitude)) &&
            Number.isFinite(Number(longitude)) &&
            Number(latitude) >= -90 &&
            Number(latitude) <= 90 &&
            Number(longitude) >= -180 &&
            Number(longitude) <= 180;

        const food = await Food.create({
            donor_id: req.user.user_id,
            food_name,
            category,
            quantity: Number(quantity),
            quantity_unit,
            description,
            expiry_time,
            pickup_address,

            latitude: validCoordinates ? Number(latitude) : undefined,
            longitude: validCoordinates ? Number(longitude) : undefined
        });

        res.status(201).json({
            message: "Food donation added successfully",
            food_id: food._id
        });

    } catch (error) {
        console.error("Add food error:", error);

        res.status(500).json({
            message: "Failed to add donation"
        });
    }
};


// Get donor's donations
const getMyDonations = async (req, res) => {
    try {
        const foods = await Food.find({
            donor_id: req.user.user_id
        }).sort({ created_at: -1 });

        res.json(foods);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch donations"
        });
    }
};


// Get all available donations
const getAvailableFood = async (req, res) => {
    try {
        const foods = await Food.find({
            status: "available",
            expiry_time: { $gt: new Date() }
        })
            .populate("donor_id", "name phone")
            .sort({ expiry_time: 1 });

        res.json(foods);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch available food"
        });
    }
};


// Get public available donations
const getPublicAvailableFood = async (req, res) => {
    try {
        const foods = await Food.find({
            status: "available",
            expiry_time: { $gt: new Date() }
        }).sort({ expiry_time: 1 });

        res.json(foods);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch public food"
        });
    }
};


module.exports = {
    addFood,
    getMyDonations,
    getAvailableFood,
    getPublicAvailableFood
};