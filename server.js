const express = require("express");
const path = require("path");
require("dotenv").config();

const app = express();
const connectDB = require("./db");

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Frontend
app.use(express.static(__dirname));

// Routes
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const foodRoutes = require("./routes/foodRoutes");
app.use("/api/food", foodRoutes);

const requestRoutes = require("./routes/requestRoutes");
app.use("/api/requests", requestRoutes);

const aiRoutes = require("./routes/aiRoutes");
app.use("/api/ai", aiRoutes);

const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admin", adminRoutes);
// Homepage
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "indexs.html"));
});

// Backend test
app.get("/api/test", (req, res) => {
    res.json({
        message: "SharePlate backend is running!"
    });
});

// Database test
app.get("/api/db-test", (req, res) => {
    const mongoose = require("mongoose");

    res.json({
        message: mongoose.connection.readyState === 1
            ? "MongoDB connected successfully!"
            : "MongoDB not connected"
    });
});

// Start server
const PORT = process.env.PORT || 3000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`SharePlate running on port ${PORT}`);
    });
});