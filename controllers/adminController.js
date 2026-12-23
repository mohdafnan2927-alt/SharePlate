const User = require("../models/User");
const Food = require("../models/Food");
const PickupRequest = require("../models/PickupRequest");

// Admin dashboard statistics
exports.getDashboardStats = async (req, res) => {
    try {
        const totalDonors = await User.countDocuments({ role: "donor" });
        const totalNGOs = await User.countDocuments({ role: "ngo" });

        const totalFood = await Food.countDocuments();
        const availableFood = await Food.countDocuments({
            status: "available",
            expiry_time: { $gt: new Date() }
        });

        const totalRequests = await PickupRequest.countDocuments();
        const pendingRequests = await PickupRequest.countDocuments({
            status: "pending"
        });

        const completedRequests = await PickupRequest.countDocuments({
            status: "completed"
        });

        res.json({
            totalDonors,
            totalNGOs,
            totalFood,
            availableFood,
            totalRequests,
            pendingRequests,
            completedRequests
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Get all users
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.json(users);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Get all donations
exports.getAllDonations = async (req, res) => {
    try {
        const donations = await Food.find()
            .populate("donor_id", "name email phone")
            .sort({ created_at: -1 });

        res.json(donations);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Delete a donation
exports.deleteDonation = async (req, res) => {
    try {
        const donation = await Food.findById(req.params.id);

        if (!donation) {
            return res.status(404).json({
                message: "Donation not found"
            });
        }

        await Food.findByIdAndDelete(req.params.id);

        res.json({
            message: "Donation deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Get all pickup requests
exports.getAllRequests = async (req, res) => {
    try {
        const requests = await PickupRequest.find()
            .populate("food_id")
            .populate("ngo_id", "name email phone")
            .sort({ requested_at: -1 });

        res.json(requests);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};