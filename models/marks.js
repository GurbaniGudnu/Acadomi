const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema({
    studentId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },

    teacherId: {                // 🔥 ADD THIS
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },

    subject: String,
    score: Number,

    date: { 
        type: Date, 
        default: Date.now 
    }
});

module.exports = mongoose.model('Marks', marksSchema);
