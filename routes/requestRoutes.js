const express = require("express");
const router = express.Router();

const {
    createRequest,
    getMyRequests,
    getDonorRequests,
    updateRequest,
    completeRequest
} = require("../controllers/requestController");

const { verifyToken, authorizeRole } = require("../middleware/authMiddleware");

router.post("/", verifyToken, authorizeRole("ngo"), createRequest);

router.get("/my-requests", verifyToken, authorizeRole("ngo"), getMyRequests);

router.get("/donor-requests", verifyToken, authorizeRole("donor"), getDonorRequests);

router.patch("/:request_id", verifyToken, authorizeRole("donor"), updateRequest);

router.patch("/:request_id/complete", verifyToken, authorizeRole("ngo"), completeRequest);

module.exports = router;