
const express = require("express");
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const { authGuard, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const allowedSlots = [
    "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30"
];

// BOOK APPOINTMENT
router.post("/", authGuard, authorize("patient"), async (req, res) => {
    try {
        const { doctorId, date, timeSlot, visitType } = req.body;

        if (!doctorId || !date || !timeSlot || !visitType) {
            return res.status(400).json({
                message: "All appointment fields are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(doctorId)) {
            return res.status(400).json({
                message: "Invalid doctor ID"
            });
        }

        if (!allowedSlots.includes(timeSlot)) {
            return res.status(400).json({
                message: "Invalid time slot"
            });
        }

        if (!["in-person", "video"].includes(visitType)) {
            return res.status(400).json({
                message: "Invalid visit type"
            });
        }

        const appointmentDate = new Date(date);

        if (isNaN(appointmentDate.getTime())) {
            return res.status(400).json({
                message: "Invalid appointment date"
            });
        }

        appointmentDate.setUTCHours(0, 0, 0, 0);

        const doctor = await Doctor.findById(doctorId);

        if (!doctor || !doctor.isAvailable) {
            return res.status(404).json({
                message: "Doctor not available"
            });
        }

        const existing = await Appointment.findOne({
            doctorId,
            date: appointmentDate,
            timeSlot,
            status: { $ne: "cancelled" }
        });

        if (existing) {
            return res.status(409).json({
                message: "This time slot is already booked"
            });
        }

        const fee = visitType === "video"
            ? Math.round(doctor.consultationFee * 0.8)
            : doctor.consultationFee;

        const appointment = await Appointment.create({
            appointmentNo: "MED" + Date.now(),
            patientId: req.user.id,
            doctorId,
            date: appointmentDate,
            timeSlot,
            visitType,
            fee
        });

        res.status(201).json({
            message: "Appointment booked successfully",
            appointment
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "This time slot is already booked"
            });
        }

        res.status(500).json({ message: error.message });
    }
});

// GET MY APPOINTMENTS
router.get("/my", authGuard, async (req, res) => {
    try {
        const appointments = await Appointment.find({
            patientId: req.user.id
        })
        .populate("doctorId", "name specialization")
        .sort({ createdAt: -1 });

        res.json({
            success: true,
            appointments
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// CANCEL APPOINTMENT
router.patch("/:id/cancel", authGuard, authorize("patient"), async (req, res) => {
    try {
        const appointment = await Appointment.findOne({
            _id: req.params.id,
            patientId: req.user.id
        });

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        if (appointment.status !== "booked") {
            return res.status(400).json({
                message: "Only booked appointments can be cancelled"
            });
        }

        appointment.status = "cancelled";
        await appointment.save();

        res.json({
            message: "Appointment cancelled successfully",
            appointment
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE APPOINTMENT STATUS (DOCTOR/ADMIN)
router.patch("/:id/status", authGuard, authorize("doctor", "admin"), async (req, res) => {
    try {
        const { status } = req.body;

        const allowedTransitions = {
            "booked": "checked-in",
            "checked-in": "in-consultation",
            "in-consultation": "completed"
        };

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        if (allowedTransitions[appointment.status] !== status) {
            return res.status(400).json({
                message: "Invalid status transition"
            });
        }

        appointment.status = status;
        await appointment.save();

        res.json({
            message: "Appointment status updated",
            appointment
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
