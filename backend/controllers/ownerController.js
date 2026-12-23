const db = require("../config/db");

// STORE OWNER DASHBOARD

exports.getDashboard = async (req, res) => {
    try {
        const ownerId = req.user.id;

        const [stores] = await db.execute(
            `SELECT
                s.id,
                s.name,
                s.email,
                s.address,
                ROUND(AVG(r.rating), 2) AS averageRating,
                COUNT(r.id) AS totalRatings
            FROM stores s
            LEFT JOIN ratings r
                ON s.id = r.store_id
            WHERE s.owner_id = ?
            GROUP BY s.id, s.name, s.email, s.address
            ORDER BY s.name ASC`,
            [ownerId]
        );

        res.json({
            stores
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to load owner dashboard"
        });
    }
};

// GET USERS WHO RATED THE OWNER'S STORE

exports.getRatings = async (req, res) => {
    try {
        const ownerId = req.user.id;

        const {
            sortBy = "name",
            order = "asc"
        } = req.query;

        const allowedColumns = {
            name: "u.name",
            email: "u.email",
            store: "s.name",
            rating: "r.rating",
            date: "r.updated_at"
        };

        const column = Object.hasOwn(
            allowedColumns, sortBy
        ) ? allowedColumns[sortBy] : "u.name";

        const direction = order === "desc"
            ? "DESC"
            : "ASC";

        const [ratings] = await db.execute(
            `SELECT
                r.id,
                u.name AS userName,
                u.email AS userEmail,
                s.name AS storeName,
                r.rating,
                r.updated_at AS submittedAt
            FROM ratings r
            INNER JOIN users u
                ON r.user_id = u.id
            INNER JOIN stores s
                ON r.store_id = s.id
            WHERE s.owner_id = ?
            ORDER BY ${column} ${direction}`,
            [ownerId]
        );

        res.json(ratings);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to fetch ratings"
        });
    }
};