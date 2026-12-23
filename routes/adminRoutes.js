const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
    getAllUsers,
    getAllDonations,
    deleteDonation,
    getAllRequests
} = require("../controllers/adminController");

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

router.use(verifyToken, authorizeRole("admin"));

router.get("/stats", getDashboardStats);

router.get("/users", getAllUsers);

router.get("/donations", getAllDonations);

router.delete("/donations/:id", deleteDonation);

router.get("/requests", getAllRequests);

module.exports = router;