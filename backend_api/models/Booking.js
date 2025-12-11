const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    bookingId: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    parkingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ParkingLot',
        required: true
    },
    slot: String,
    vehicleNumber: String,
    vehicleType: {
        type: String,
        enum: ['car', 'bike'],
        required: true,
        default: 'car'
    },
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: Date,
    totalAmount: Number,
    status: {
        type: String,
        enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'PARKED', 'COMPLETED'],
        default: 'PENDING'
    },
    paymentOrderId: String,
    paymentId: String,
    // Revenue Sharing Fields
    taxAmount: Number,
    platformFee: Number,
    ownerShare: Number,
    entryTime: Date,
    exitTime: Date,
    actualStartTime: Date,
    actualEndTime: Date,
    lateArrivalsUsed: { type: Number, default: 0 },
    overtimeMinutes: { type: Number, default: 0 },
    priceMultiplier: { type: Number, default: 1 },
    brownieEarned: { type: Number, default: 0 },
    brownieUsed: { type: Number, default: 0 },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Booking', BookingSchema);
