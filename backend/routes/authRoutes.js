const express = require("express");
const { body } = require("express-validator");

const {
    register,
    login,
    changePassword
} = require("../controllers/authController");

const {
    authenticate,
    authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

const passwordValidation = (field) =>
    body(field)
        .isString()
        .bail()
        .isLength({ min: 8, max: 16 })
        .withMessage("Password must be 8-16 characters")
        .matches(/[A-Z]/)
        .withMessage("Password requires an uppercase letter")
        .matches(/[!@#$%^&*(),.?":{}|<>_+\-=~`;/\\\[\]]/)
        .withMessage("Password requires a special character");

router.post(
    "/register",
    [
        body("name")
            .isString()
            .bail()
            .trim()
            .isLength({ min: 20, max: 60 })
            .withMessage("Name must be 20-60 characters"),

        body("email")
            .isEmail()
            .withMessage("Enter a valid email")
            .trim()
            .toLowerCase(),

        body("address")
            .isString()
            .bail()
            .trim()
            .notEmpty()
            .withMessage("Address is required")
            .isLength({ max: 400 })
            .withMessage("Address cannot exceed 400 characters"),

        passwordValidation("password")
    ],
    register
);

router.post(
    "/login",
    [
        body("email")
            .isEmail()
            .withMessage("Enter a valid email")
            .trim()
            .toLowerCase(),

        body("password")
            .isString()
            .notEmpty()
            .withMessage("Password is required")
    ],
    login
);

router.put(
    "/change-password",
    authenticate,
    authorize("user", "owner", "admin"),
    [
        body("oldPassword")
            .isString()
            .notEmpty()
            .withMessage("Current password is required"),

        passwordValidation("newPassword")
    ],
    changePassword
);

module.exports = router;