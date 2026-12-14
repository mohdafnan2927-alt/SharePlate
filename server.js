const express = require("express");
const path = require("path");
require("dotenv").config();

const app = express();
const db = require("./db");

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
app.get("/api/db-test", async (req, res) => {
    try {
        const [result] = await db.query("SELECT 1 AS connected");

        res.json({
            message: "MySQL connected successfully!",
            result
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: error.message
        });
    }
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`SharePlate running on port ${PORT}`);
});