const mongoose = require('mongoose');

const parkingLotSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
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
    total_slots: {
        type: Number,
        required: true
    },
    base_price: {
        type: Number,
        required: true
    },
    image_url: {
        type: String
    },
    rating: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
    },
    ownerId: {
        type: String, // In a real app, this would be mongoose.Schema.Types.ObjectId
        required: false
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    revenueSharePercentage: {
        type: Number,
        default: 40 // 40% to owner
    },
    plot_area: {
        type: Number,
        required: false // Optional for existing records, required for new
    }
});

parkingLotSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('ParkingLot', parkingLotSchema);
