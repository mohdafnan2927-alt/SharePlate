const db = require("../db");

// NGO sends pickup request
const createRequest = async (req, res) => {
    try {
        const { food_id } = req.body;
        const ngo_id = req.user.user_id;

        if (!food_id) {
            return res.status(400).json({ message: "Food ID is required" });
        }

        const [food] = await db.query(
            `SELECT * FROM food_donations
             WHERE food_id = ?
             AND status = 'available'
             AND expiry_time > NOW()`,
            [food_id]
        );

        if (food.length === 0) {
            return res.status(404).json({
                message: "Food is unavailable or expired"
            });
        }

        const [existing] = await db.query(
            `SELECT * FROM pickup_requests
             WHERE food_id = ? AND ngo_id = ?
             AND status IN ('pending', 'accepted')`,
            [food_id, ngo_id]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                message: "You have already requested this food"
            });
        }

        await db.query(
            `INSERT INTO pickup_requests (food_id, ngo_id)
             VALUES (?, ?)`,
            [food_id, ngo_id]
        );

        res.status(201).json({
            message: "Pickup request sent successfully!"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// NGO views their requests
const getMyRequests = async (req, res) => {
    try {
        const ngo_id = req.user.user_id;

        const [requests] = await db.query(
            `SELECT pr.*, fd.food_name, fd.quantity,
                    fd.quantity_unit, fd.pickup_address
             FROM pickup_requests pr
             JOIN food_donations fd ON pr.food_id = fd.food_id
             WHERE pr.ngo_id = ?
             ORDER BY pr.requested_at DESC`,
            [ngo_id]
        );

        res.json(requests);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Donor views requests for their food
const getDonorRequests = async (req, res) => {
    try {
        const donor_id = req.user.user_id;

        const [requests] = await db.query(
            `SELECT pr.*, fd.food_name, fd.quantity,
                    u.name AS ngo_name, u.phone AS ngo_phone
             FROM pickup_requests pr
             JOIN food_donations fd ON pr.food_id = fd.food_id
             JOIN users u ON pr.ngo_id = u.user_id
             WHERE fd.donor_id = ?
             ORDER BY pr.requested_at DESC`,
            [donor_id]
        );

        res.json(requests);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Donor accepts or rejects request
const updateRequestStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { request_id } = req.params;
        const donor_id = req.user.user_id;

        if (!["accepted", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        const [result] = await db.query(
            `UPDATE pickup_requests pr
             JOIN food_donations fd ON pr.food_id = fd.food_id
             SET pr.status = ?
             WHERE pr.request_id = ?
             AND fd.donor_id = ?
             AND pr.status = 'pending'`,
            [status, request_id, donor_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Request not found or already processed"
            });
        }

        if (status === "accepted") {
            await db.query(
                `UPDATE food_donations fd
                 JOIN pickup_requests pr ON fd.food_id = pr.food_id
                 SET fd.status = 'reserved'
                 WHERE pr.request_id = ?`,
                [request_id]
            );
        }

        res.json({
            message: `Request ${status} successfully`
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// NGO marks pickup as completed
const completePickup = async (req, res) => {
    const connection = await db.getConnection();

    try {
        const { request_id } = req.params;
        const ngo_id = req.user.user_id;

        await connection.beginTransaction();

        const [requests] = await connection.query(
            `SELECT * FROM pickup_requests
             WHERE request_id = ?
             AND ngo_id = ?
             AND status = 'accepted'
             FOR UPDATE`,
            [request_id, ngo_id]
        );

        if (requests.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: "Accepted request not found"
            });
        }

        await connection.query(
            `UPDATE pickup_requests
             SET status = 'completed'
             WHERE request_id = ?`,
            [request_id]
        );

        await connection.query(
            `UPDATE food_donations
             SET status = 'completed'
             WHERE food_id = ?`,
            [requests[0].food_id]
        );

        await connection.commit();

        res.json({
            message: "Pickup completed successfully!"
        });

    } catch (error) {
        await connection.rollback();

        res.status(500).json({
            message: error.message
        });

    } finally {
        connection.release();
    }
};

module.exports = {
    createRequest,
    getMyRequests,
    getDonorRequests,
    updateRequestStatus,
    completePickup
};
