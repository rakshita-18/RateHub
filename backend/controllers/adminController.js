const db = require("../config/db");
const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");

// DASHBOARD STATISTICS

exports.getDashboard = async (req, res) => {
    try {
        const [[users]] = await db.query(
            "SELECT COUNT(*) AS total FROM users"
        );

        const [[stores]] = await db.query(
            "SELECT COUNT(*) AS total FROM stores"
        );

        const [[ratings]] = await db.query(
            "SELECT COUNT(*) AS total FROM ratings"
        );

        res.json({
            totalUsers: users.total,
            totalStores: stores.total,
            totalRatings: ratings.total
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to load dashboard"
        });
    }
};

// ADD NEW USER

exports.addUser = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: errors.array()[0].msg
        });
    }

    try {
        const {
            name,
            email,
            password,
            address,
            role
        } = req.body;

        const [existing] = await db.execute(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(
            password, 12
        );

        await db.execute(
            `INSERT INTO users
            (name, email, password, address, role)
            VALUES (?, ?, ?, ?, ?)`,
            [name, email, hashedPassword, address, role]
        );

        res.status(201).json({
            message: "User added successfully"
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        console.error(error.message);
        res.status(500).json({
            message: "Failed to add user"
        });
    }
};

// ADD NEW STORE

exports.addStore = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: errors.array()[0].msg
        });
    }

    try {
        const {
            name,
            email,
            address,
            owner_id
        } = req.body;

        if (owner_id != null) {
            const [owners] = await db.execute(
                "SELECT id FROM users WHERE id = ? AND role = 'owner'",
                [owner_id]
            );

            if (owners.length === 0) {
                return res.status(400).json({
                    message: "Invalid store owner"
                });
            }
        }

        await db.execute(
            `INSERT INTO stores
            (name, email, address, owner_id)
            VALUES (?, ?, ?, ?)`,
            [name, email, address, owner_id ?? null]
        );

        res.status(201).json({
            message: "Store added successfully"
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Store email already exists"
            });
        }

        console.error(error.message);
        res.status(500).json({
            message: "Failed to add store"
        });
    }
};

// GET ALL USERS WITH FILTERING AND SORTING

exports.getUsers = async (req, res) => {
    try {
        const {
            name = "",
            email = "",
            address = "",
            role = "",
            sortBy = "name",
            order = "asc"
        } = req.query;

        const allowedColumns = [
            "name", "email", "address", "role"
        ];

        const column = allowedColumns.includes(sortBy)
            ? sortBy
            : "name";

        const direction = order === "desc"
            ? "DESC"
            : "ASC";

        let sql = `
            SELECT id, name, email, address, role
            FROM users
            WHERE name LIKE ?
            AND email LIKE ?
            AND address LIKE ?
        `;

        const params = [
            `%${name}%`,
            `%${email}%`,
            `%${address}%`
        ];

        if (role) {
            sql += " AND role = ?";
            params.push(role);
        }

        sql += ` ORDER BY ${column} ${direction}`;

        const [users] = await db.execute(sql, params);

        res.json(users);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to fetch users"
        });
    }
};

// GET ALL STORES WITH AVERAGE RATING

exports.getStores = async (req, res) => {
    try {
        const {
            name = "",
            email = "",
            address = "",
            sortBy = "name",
            order = "asc"
        } = req.query;

        const allowedColumns = {
            name: "s.name",
            email: "s.email",
            address: "s.address",
            rating: "rating"
        };

        const column = Object.hasOwn(
            allowedColumns, sortBy
        ) ? allowedColumns[sortBy] : "s.name";

        const direction = order === "desc"
            ? "DESC"
            : "ASC";

        const [stores] = await db.execute(
            `SELECT
                s.id,
                s.name,
                s.email,
                s.address,
                s.owner_id,
                ROUND(AVG(r.rating), 2) AS rating
            FROM stores s
            LEFT JOIN ratings r
                ON s.id = r.store_id
            WHERE s.name LIKE ?
            AND s.email LIKE ?
            AND s.address LIKE ?
            GROUP BY s.id, s.name, s.email,
                     s.address, s.owner_id
            ORDER BY ${column} ${direction}`,
            [
                `%${name}%`,
                `%${email}%`,
                `%${address}%`
            ]
        );

        res.json(stores);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to fetch stores"
        });
    }
};

// VIEW INDIVIDUAL USER DETAILS

exports.getUserDetails = async (req, res) => {
    try {
        const [users] = await db.execute(
            `SELECT id, name, email, address, role
             FROM users WHERE id = ?`,
            [req.params.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const user = users[0];

        if (user.role === "owner") {
            const [stores] = await db.execute(
                `SELECT s.id, s.name,
                    ROUND(AVG(r.rating), 2) AS rating
                 FROM stores s
                 LEFT JOIN ratings r
                    ON s.id = r.store_id
                 WHERE s.owner_id = ?
                 GROUP BY s.id, s.name`,
                [user.id]
            );

            user.stores = stores;
        }

        res.json(user);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to fetch user details"
        });
    }
};