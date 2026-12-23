const express = require("express");
const { body, param } = require("express-validator");

const {
    getStores,
    submitRating
} = require("../controllers/userController");

const {
    authenticate,
    authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);
router.use(authorize("user"));

// View and search stores

router.get("/stores", getStores);

// Submit or modify rating

router.put(
    "/stores/:storeId/rating",
    [
        param("storeId")
            .isInt({ min: 1 })
            .withMessage("Invalid store ID"),

        body("rating")
            .isInt({ min: 1, max: 5 })
            .withMessage("Rating must be between 1 and 5")
    ],
    submitRating
);

module.exports = router;