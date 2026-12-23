const express = require("express");

const {
    getDashboard,
    getRatings
} = require("../controllers/ownerController");

const {
    authenticate,
    authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);
router.use(authorize("owner"));

router.get("/dashboard", getDashboard);

router.get("/ratings", getRatings);

module.exports = router;