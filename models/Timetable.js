const mongoose = require("mongoose");

const timetableSchema = new mongoose.Schema({
    classroomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Classroom",
        required: true
    },
    day: String,
    timeSlot: String,
    subject: String,
    room: String,
    teacher: String
});


module.exports = mongoose.model("Timetable", timetableSchema);
