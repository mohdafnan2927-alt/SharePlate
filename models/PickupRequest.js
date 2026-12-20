const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
    food_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Food",
        required: true
    },
    ngo_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "accepted", "rejected", "completed", "cancelled"],
        default: "pending"
    },
    requested_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("PickupRequest", requestSchema);