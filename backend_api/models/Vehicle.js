const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    vehicleNumber: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['Car', 'Bike'],
        required: true
    },
    modelName: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Compound index to help with queries (though vehicleNumber is unique anyway)
vehicleSchema.index({ user: 1 });

module.exports = mongoose.model('Vehicle', vehicleSchema);
