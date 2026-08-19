const Registration = require("../models/registration");
const Event = require("../models/event");

// Register for an event
async function registerForEvent(req, res) {
    try {
        const { eventId } = req.body;

        if (!eventId) {
            return res.status(400).json({
                error: "Event ID is required"
            });
        }

        // Check whether the event exists
        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({
                error: "Event not found"
            });
        }

        // Check if the user has already registered
        const existingRegistration = await Registration.findOne({
            user: req.userId,
            event: eventId
        });

        if (existingRegistration) {
            return res.status(400).json({
                error: "You are already registered for this event"
            });
        }

        // Count current registrations
        const registrationCount = await Registration.countDocuments({
            event: eventId
        });

        // Check event capacity
        if (registrationCount >= event.capacity) {
            return res.status(400).json({
                error: "Event is full"
            });
        }

        // Create registration
        const registration = await Registration.create({
            user: req.userId,
            event: eventId
        });

        res.status(201).json({
            message: "Registration successful",
            registration
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
}


// Get logged-in user's registrations
async function getMyRegistrations(req, res) {
    try {
        const registrations = await Registration.find({
            user: req.userId
        })
            .populate("event")
            .sort({ registeredAt: -1 });

        res.json(registrations);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
}


// Cancel registration
async function cancelRegistration(req, res) {
    try {
        const registration = await Registration.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!registration) {
            return res.status(404).json({
                error: "Registration not found"
            });
        }

        res.json({
            message: "Registration cancelled successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
}


module.exports = {
    registerForEvent,
    getMyRegistrations,
    cancelRegistration
};