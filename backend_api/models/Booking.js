const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    bookingId: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: String,
        required: true
    },
    parkingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ParkingLot',
        required: true
    },
    slot: String,
    vehicleNumber: String,
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: Date,
    totalAmount: Number,
    status: {
        type: String,
        enum: ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'],
        default: 'CONFIRMED'
    },
    // Revenue Sharing Fields
    taxAmount: Number,
    platformFee: Number,
    ownerShare: Number,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Booking', BookingSchema);
