const mongoose = require("mongoose");

const systemLogSchema = new mongoose.Schema({
    title: String,
    userEmail: String
}, { timestamps: true });

module.exports = mongoose.model("SystemLog", systemLogSchema);