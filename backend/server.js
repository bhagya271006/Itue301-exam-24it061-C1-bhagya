
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

// Import routes
const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);

// Home API
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to MediSlot API!"
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Global Error Handler
app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({
        message: "Internal Server Error"
    });
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, {
    family: 4,
    serverSelectionTimeoutMS: 30000,
    enableOverloadRetargeting: true,
    maxPoolSize: 5
})


.then(() => {
    console.log("MongoDB Atlas Connected Successfully!");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`MediSlot server running on port ${PORT}`);
    });
})
.catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
});
