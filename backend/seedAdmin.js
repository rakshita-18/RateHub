require("dotenv").config();

const db = require("./config/db");
const bcrypt = require("bcryptjs");

async function createAdmin() {
    try {
        const name = "RateHub System Administrator";
        const email = "admin@ratehub.com";
        const password = process.env.ADMIN_PASSWORD;
        const address = "Pune, Maharashtra, India";

        if (!password ||
            password.length < 8 ||
            password.length > 16 ||
            !/[A-Z]/.test(password) ||
            !/[^a-zA-Z0-9\s]/.test(password)) {
            throw new Error("Set a valid ADMIN_PASSWORD in .env");
        }

        const [existing] = await db.execute(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            console.log("Admin already exists");
            return;
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        await db.execute(
            `INSERT INTO users
            (name, email, password, address, role)
            VALUES (?, ?, ?, ?, ?)`,
            [name, email, hashedPassword, address, "admin"]
        );

        console.log("Admin created successfully");

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

createAdmin();