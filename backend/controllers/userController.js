const db = require("../config/db");
const { validationResult } = require("express-validator");

// GET ALL STORES

exports.getStores = async (req, res) => {
    try {
        const {
            name = "",
            address = "",
            sortBy = "name",
            order = "asc"
        } = req.query;

        const allowedColumns = {
            name: "s.name",
            address: "s.address",
            rating: "overall_rating",
            user_rating: "user_rating"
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
                s.address,
                ROUND(AVG(r.rating), 2) AS overall_rating,
                MAX(
                    CASE
                        WHEN r.user_id = ?
                        THEN r.rating
                        ELSE NULL
                    END
                ) AS user_rating
            FROM stores s
            LEFT JOIN ratings r
                ON s.id = r.store_id
            WHERE s.name LIKE ?
            AND s.address LIKE ?
            GROUP BY s.id, s.name, s.address
            ORDER BY ${column} ${direction}`,
            [
                req.user.id,
                `%${name}%`,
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

// SUBMIT OR UPDATE RATING

exports.submitRating = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: errors.array()[0].msg
        });
    }

    try {
        const storeId = req.params.storeId;
        const userId = req.user.id;
        const rating = Number(req.body.rating);

        const [stores] = await db.execute(
            "SELECT id FROM stores WHERE id = ?",
            [storeId]
        );

        if (stores.length === 0) {
            return res.status(404).json({
                message: "Store not found"
            });
        }

        await db.execute(
            `INSERT INTO ratings
            (user_id, store_id, rating)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
            rating = ?`,
            [userId, storeId, rating, rating]
        );

        res.json({
            message: "Rating saved successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to save rating"
        });
    }
};