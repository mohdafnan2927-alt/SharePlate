const express = require("express");
const router = express.Router();

const {
    addFood,
    getMyDonations,
    getAvailableFood,
    getPublicAvailableFood
} = require("../controllers/foodController");

const { verifyToken, authorizeRole } = require("../middleware/authMiddleware");

router.post("/", verifyToken, authorizeRole("donor"), addFood);

router.get("/my-donations", verifyToken, authorizeRole("donor"), getMyDonations);

router.get("/available", verifyToken, authorizeRole("ngo"), getAvailableFood);

router.get("/public-available", getPublicAvailableFood);

module.exports = router;