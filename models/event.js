const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    classroomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Classroom",
        required: true
    },
    title: String,
    type: String,
    date: Date,
    startTime: String,
    endTime: String,
    location: String
}, { timestamps: true });

module.exports = mongoose.model("Event", eventSchema);
