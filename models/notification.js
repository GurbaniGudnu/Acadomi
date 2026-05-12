const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    type: String,
    title: String,
    message: String,
    icon: String,
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event" },

    // 🔥 This field is REQUIRED for preventing duplicate notifications
    lastPercentage: { type: Number, default: null }
    
}, { timestamps: true });

module.exports = mongoose.model("Notification", notificationSchema);
