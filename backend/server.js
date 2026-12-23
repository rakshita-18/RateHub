require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes");
const ownerRoutes = require("./routes/ownerRoutes");

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL ||
        "http://localhost:5173"
}));

app.use(express.json());

// API ROUTES

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/owner", ownerRoutes);

// HOME ROUTE

app.get("/", (req, res) => {
    res.json({
        message: "Rating System Backend is Running"
    });
});

// DATABASE HEALTH CHECK

app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            message: "Database connected successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// INVALID ROUTE

app.use((req, res) => {
    res.status(404).json({
        message: "API route not found"
    });
});

// GLOBAL ERROR HANDLER

app.use((error, req, res, next) => {
    console.error(error.message);

    const status = error.status === 400 ? 400 : 500;

    res.status(status).json({
        message: status === 400
            ? "Invalid request"
            : "Internal server error"
    });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }

        await db.query("SELECT 1");

        console.log("MySQL connected successfully");

        app.listen(PORT, () => {
            console.log(
                `Server running on http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error(error.message);
        process.exit(1);
    }
}

startServer();