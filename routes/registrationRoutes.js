const express = require("express");

const {
    registerForEvent,
    getMyRegistrations,
    cancelRegistration
} = require("../controllers/registrationController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Register for an event
router.post("/", authMiddleware, registerForEvent);

// Get logged-in user's registrations
router.get("/my", authMiddleware, getMyRegistrations);

// Cancel registration
router.delete("/:id", authMiddleware, cancelRegistration);

module.exports = router;