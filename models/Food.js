const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema({
    donor_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    food_name: { type: String, required: true },
    category: String,
    quantity: { type: Number, required: true },
    quantity_unit: String,
    description: String,
    expiry_time: { type: Date, required: true },
    pickup_address: String,
    latitude: Number,
    longitude: Number,
    status: {
        type: String,
        enum: ["available", "reserved", "completed", "expired"],
        default: "available"
    },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Food", foodSchema);