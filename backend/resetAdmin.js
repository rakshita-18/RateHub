require("dotenv").config();

const db = require("./config/db");
const bcrypt = require("bcryptjs");

async function resetAdmin() {
    try {
        const password = process.env.ADMIN_PASSWORD;

        if (!password ||
            password.length < 8 ||
            password.length > 16 ||
            !/[A-Z]/.test(password) ||
            !/[^a-zA-Z0-9\s]/.test(password)) {
            throw new Error("Invalid ADMIN_PASSWORD");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const [result] = await db.execute(
            "UPDATE users SET password = ? WHERE email = ? AND role = 'admin'",
            [hashedPassword, "admin@ratehub.com"]
        );

        if (result.affectedRows === 0) {
            console.log("Admin account not found");
        } else {
            console.log("Admin password reset successfully");
        }

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

resetAdmin();