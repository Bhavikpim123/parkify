const Booking = require('../models/Booking');
const ParkingLot = require('../models/ParkingLot');
const User = require('../models/User');

// @desc    Scan Entry QR
// @route   POST /api/scan/entry
exports.scanEntry = async (req, res) => {
    const { bookingId } = req.body;

    try {
        const booking = await Booking.findOne({ bookingId });
        if (!booking) return res.status(404).json({ error: 'Booking not found' });

        if (booking.status !== 'CONFIRMED') {
            return res.status(400).json({ error: `Invalid booking status: ${booking.status}` });
        }

        // Update Booking
        booking.status = 'PARKED';
        booking.entryTime = new Date();
        booking.actualStartTime = new Date();
        await booking.save();

        // Update Occupancy (Optional, if not already reserved)
        // Since booking reserves a slot, occupancy might already be accounted for.
        // But for "Live View", we might want to flag it as "Occupied - In Lot"

        res.json({ message: 'Entry Confirmed', booking });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// @desc    Scan Exit QR & Billing
// @route   POST /api/scan/exit
exports.scanExit = async (req, res) => {
    const { bookingId } = req.body;

    try {
        const booking = await Booking.findOne({ bookingId }).populate('userId');
        if (!booking) return res.status(404).json({ error: 'Booking not found' });

        if (booking.status !== 'PARKED') {
            return res.status(400).json({ error: `Invalid booking status: ${booking.status}` });
        }

        const now = new Date();
        const endTime = new Date(booking.endTime);
        booking.exitTime = now;
        booking.actualEndTime = now;

        let message = 'Exit Confirmed';
        let penalty = 0;
        let brownieEarned = 0;
        let updatedWalletBalance = booking.userId.walletBalance;

        // 1. Check Overtime
        if (now > endTime) {
            const diffMs = now - endTime;
            const diffMins = Math.ceil(diffMs / (1000 * 60));
            booking.overtimeMinutes = diffMins;

            // Penalty Calculation: Overtime * Multiplier * Base Rate (approx)
            // Simplified: ₹10 per 30 mins overtime * multiplier
            const basePenaltyRate = 10;
            const multiplier = booking.priceMultiplier || 1;
            penalty = Math.ceil(diffMins / 30) * basePenaltyRate * multiplier;

            // Deduct from Wallet
            const user = await User.findById(booking.userId._id);
            if (user) {
                user.walletBalance = (user.walletBalance || 0) - penalty; // Can go negative
                await user.save();
                updatedWalletBalance = user.walletBalance;
            }
            message = `Exit Confirmed. Overtime Penalty: ₹${penalty} deducted.`;
        }
        // 2. Check Early Exit (Reward)
        else {
            const diffMs = endTime - now;
            const diffMins = Math.floor(diffMs / (1000 * 60));

            // Reward: 1 Brownie Point per 10 mins unused
            brownieEarned = Math.floor(diffMins / 10);
            if (brownieEarned > 0) {
                const user = await User.findById(booking.userId._id);
                if (user) {
                    user.browniePoints = (user.browniePoints || 0) + brownieEarned;
                    await user.save();
                }
                booking.brownieEarned = brownieEarned;
                message = `Exit Confirmed. You earned ${brownieEarned} Brownie Points!`;
            }
        }

        booking.status = 'COMPLETED';
        await booking.save();

        res.json({
            message,
            booking,
            penalty,
            brownieEarned,
            walletBalance: updatedWalletBalance // Return updated balance
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};
