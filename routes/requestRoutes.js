const express = require("express");
const router = express.Router();

const {
    createRequest,
    getMyRequests,
    getDonorRequests,
    updateRequestStatus,
    completePickup
} = require("../controllers/requestController");

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

// NGO routes
router.post("/", verifyToken, authorizeRole("ngo"), createRequest);
router.get("/my-requests", verifyToken, authorizeRole("ngo"), getMyRequests);

router.patch(
    "/:request_id/complete",
    verifyToken,
    authorizeRole("ngo"),
    completePickup
);

// Donor routes
router.get("/donor-requests", verifyToken, authorizeRole("donor"), getDonorRequests);

router.patch(
    "/:request_id",
    verifyToken,
    authorizeRole("donor"),
    updateRequestStatus
);

module.exports = router;