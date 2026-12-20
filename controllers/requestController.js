
const Food = require("../models/Food");
const PickupRequest = require("../models/PickupRequest");
const mongoose = require("mongoose");

// NGO sends pickup request
const createRequest = async (req, res) => {
    try {
        const { food_id } = req.body;
        const ngo_id = req.user.user_id;

        if (!mongoose.isValidObjectId(food_id)) {
            return res.status(400).json({ message: "Invalid food ID" });
        }

        const food = await Food.findOne({
            _id: food_id,
            status: "available",
            expiry_time: { $gt: new Date() }
        });

        if (!food) {
            return res.status(404).json({
                message: "Food is unavailable or expired"
            });
        }

        const existing = await PickupRequest.findOne({
            food_id,
            ngo_id,
            status: { $in: ["pending", "accepted"] }
        });

        if (existing) {
            return res.status(400).json({
                message: "You have already requested this food"
            });
        }

        await PickupRequest.create({
            food_id,
            ngo_id
        });

        res.status(201).json({
            message: "Pickup request sent successfully!"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// NGO views their requests
const getMyRequests = async (req, res) => {
    try {
        const requests = await PickupRequest.find({
            ngo_id: req.user.user_id
        })
        .populate("food_id")
        .sort({ requested_at: -1 });

        res.json(requests);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Donor views requests for their food
const getDonorRequests = async (req, res) => {
    try {
        const foods = await Food.find({
            donor_id: req.user.user_id
        }).select("_id");

        const foodIds = foods.map(food => food._id);

        const requests = await PickupRequest.find({
            food_id: { $in: foodIds }
        })
        .populate("food_id")
        .populate("ngo_id", "name phone")
        .sort({ requested_at: -1 });

        res.json(requests);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Donor accepts or rejects request
const updateRequest = async (req, res) => {
    try {
        const { status } = req.body;
        const { request_id } = req.params;

        if (!["accepted", "rejected"].includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const request = await PickupRequest.findOne({
            _id: request_id,
            status: "pending"
        }).populate("food_id");

        if (!request) {
            return res.status(404).json({
                message: "Request not found or already processed"
            });
        }

        if (request.food_id.donor_id.toString() !== req.user.user_id) {
            return res.status(403).json({ message: "Not your donation" });
        }

        if (status === "accepted") {
            const food = await Food.findOneAndUpdate(
                {
                    _id: request.food_id._id,
                    status: "available"
                },
                { status: "reserved" },
                { new: true }
            );

            if (!food) {
                return res.status(409).json({
                    message: "Food is no longer available"
                });
            }
        }

        request.status = status;
        await request.save();

        res.json({
            message: `Request ${status} successfully`
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// NGO marks pickup as completed
const completeRequest = async (req, res) => {
    try {
        const { request_id } = req.params;

        const request = await PickupRequest.findOne({
            _id: request_id,
            ngo_id: req.user.user_id,
            status: "accepted"
        });

        if (!request) {
            return res.status(404).json({
                message: "Accepted request not found"
            });
        }

        request.status = "completed";
        await request.save();

        await Food.findByIdAndUpdate(request.food_id, {
            status: "completed"
        });

        res.json({
            message: "Pickup completed successfully!"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


module.exports = {
    createRequest,
    getMyRequests,
    getDonorRequests,
    updateRequest,
    completeRequest
};