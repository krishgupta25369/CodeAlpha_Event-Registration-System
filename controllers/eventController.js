const Event = require("../models/event");

// Create Event
async function createEvent(req, res) {
    try {
        const {
            title,
            description,
            date,
            location,
            capacity
        } = req.body;

        if (
            !title ||
            !description ||
            !date ||
            !location ||
            !capacity
        ) {
            return res.status(400).json({
                error: "All fields are required"
            });
        }

        const event = await Event.create({
            title,
            description,
            date,
            location,
            capacity,
            organizer: req.userId
        });

        res.status(201).json({
            message: "Event created successfully",
            event
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
}


// Get All Events
async function getEvents(req, res) {
    try {
        const events = await Event.find()
            .populate("organizer", "name email")
            .sort({ date: 1 });

        res.json(events);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
}


// Get Event By ID
async function getEventById(req, res) {
    try {
        const event = await Event.findById(req.params.id)
            .populate("organizer", "name email");

        if (!event) {
            return res.status(404).json({
                error: "Event not found"
            });
        }

        res.json(event);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
}

// Update Event
async function updateEvent(req, res) {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                error: "Event not found"
            });
        }

        // Only the organizer can update the event
        if (event.organizer.toString() !== req.userId) {
            return res.status(403).json({
                error: "You are not authorized to update this event"
            });
        }

        const updatedEvent = await Event.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        res.json({
            message: "Event updated successfully",
            event: updatedEvent
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
}


// Delete Event
async function deleteEvent(req, res) {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                error: "Event not found"
            });
        }

        // Only the organizer can delete the event
        if (event.organizer.toString() !== req.userId) {
            return res.status(403).json({
                error: "You are not authorized to delete this event"
            });
        }

        await Event.findByIdAndDelete(req.params.id);

        res.json({
            message: "Event deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
}

module.exports = {
    createEvent,
    getEvents,
    getEventById,
    updateEvent,
    deleteEvent
};