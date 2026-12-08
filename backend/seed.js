
const mongoose = require("mongoose");
require("dotenv").config();

const Doctor = require("./models/Doctor");

const doctors = [
    {
        name: "Dr. Rahul Sharma",
        specialization: "Cardiologist",
        consultationFee: 800,
        isAvailable: true
    },
    {
        name: "Dr. Priya Patel",
        specialization: "Dermatologist",
        consultationFee: 600,
        isAvailable: true
    },
    {
        name: "Dr. Amit Shah",
        specialization: "Neurologist",
        consultationFee: 1000,
        isAvailable: false
    }
];

async function seedDoctors() {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            family: 4,
            serverSelectionTimeoutMS: 15000
        });

        console.log("MongoDB Connected!");

        for (const doctor of doctors) {
            await Doctor.findOneAndUpdate(
                { name: doctor.name },
                doctor,
                { upsert: true, new: true }
            );
        }

        console.log("3 Doctors Added Successfully!");

        await mongoose.disconnect();
        process.exit(0);

    } catch (error) {
        console.error("FULL ERROR:", error);

        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }

        process.exit(1);
    }
}

seedDoctors();
