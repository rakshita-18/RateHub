const express = require("express");
const { body } = require("express-validator");

const {
    getDashboard,
    addUser,
    addStore,
    getUsers,
    getStores,
    getUserDetails
} = require("../controllers/adminController");

const {
    authenticate,
    authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

// Only administrators can access these routes

router.use(authenticate);
router.use(authorize("admin"));

// Common validations

const commonValidation = [
    body("name")
        .isString()
        .bail()
        .trim()
        .isLength({ min: 20, max: 60 })
        .withMessage("Name must be 20-60 characters"),

    body("email")
        .isString()
        .bail()
        .trim()
        .isEmail()
        .withMessage("Enter a valid email")
        .toLowerCase(),

    body("address")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Address is required")
        .isLength({ max: 400 })
        .withMessage("Address cannot exceed 400 characters")
];

// Dashboard

router.get("/dashboard", getDashboard);

// User management

router.post(
    "/users",
    [
        ...commonValidation,

        body("password")
            .isString()
            .bail()
            .isLength({ min: 8, max: 16 })
            .withMessage("Password must be 8-16 characters")
            .matches(/[A-Z]/)
            .withMessage("Uppercase letter required")
            .matches(/[^a-zA-Z0-9\s]/)
            .withMessage("Special character required"),

        body("role")
            .isIn(["admin", "user", "owner"])
            .withMessage("Invalid user role")
    ],
    addUser
);

router.get("/users", getUsers);

router.get("/users/:id", getUserDetails);

// Store management

router.post(
    "/stores",
    [
        ...commonValidation,

        body("owner_id")
            .optional({ values: "null" })
            .isInt({ min: 1 })
            .withMessage("Invalid owner ID")
    ],
    addStore
);

router.get("/stores", getStores);

module.exports = router;