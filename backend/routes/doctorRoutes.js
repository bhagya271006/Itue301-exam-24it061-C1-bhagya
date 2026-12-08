
const express = require("express");
const Doctor = require("../models/Doctor");

const router = express.Router();

// GET ALL DOCTORS
router.get("/", async (req, res) => {
    try {
        const doctors = await Doctor.find();

        res.status(200).json({
            success: true,
            doctors
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
