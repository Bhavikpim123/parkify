const mongoose = require('mongoose');

const landmarkSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        index: true
    },
    city: {
        type: String,
        required: true,
        index: true
    },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    },
    type: {
        type: String,
        enum: ['Mall', 'Hospital', 'Station', 'Market', 'TouristSpot', 'Other'],
        default: 'Other'
    }
});

landmarkSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Landmark', landmarkSchema);
