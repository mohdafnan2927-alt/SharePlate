const express = require("express");
const router = express.Router();

const {
    addFood,
    getMyFoods,
    getAvailableFoods
} = require("../controllers/foodController");

const { verifyToken, authorizeRole } = require("../middleware/authMiddleware");

router.post("/", verifyToken, authorizeRole("donor"), addFood);

router.get("/my-donations", verifyToken, authorizeRole("donor"), getMyFoods);

router.get("/available", verifyToken, authorizeRole("ngo"), getAvailableFoods);

router.get("/public-available", getAvailableFoods);
module.exports = router;