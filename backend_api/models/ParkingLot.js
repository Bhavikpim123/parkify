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
    address: {
        type: String,
        required: true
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
        required: false // Deprecated, use capacity instead
    },
    capacity: {
        car: { type: Number, default: 0 },
        bike: { type: Number, default: 0 }
    },
    base_price: {
        type: Number,
        required: false // Deprecated, use price instead
    },
    price: {
        car: { type: Number, default: 50 },
        bike: { type: Number, default: 20 }
    },
    landmark: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Landmark',
        required: false
    },
    landmarks: {
        type: [String],
        default: []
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
