const mongoose = require('mongoose');

// Support both local (username/password) and Google OAuth users.
// Make password and googleID optional so a user can have either or both.
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: false,
    },
    googleID: {
        type: String,
        required: false,
        unique: true,
        sparse: true
    },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);