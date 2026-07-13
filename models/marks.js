const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema({
    studentId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },

    teacherId: {                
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
