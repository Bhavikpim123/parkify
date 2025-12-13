const Booking = require('../models/Booking');
const ParkingLot = require('../models/ParkingLot');

// @desc    Scan Entry QR
// @route   POST /api/scan/entry
exports.scanEntry = async (req, res) => {
    const { qrData, gateId } = req.body; // qrData contains minimal booking info

    try {
        // Parse QR Data
        let bookingId;
        try {
            const data = JSON.parse(qrData);
            bookingId = data.id;
        } catch (e) {
            return res.status(400).json({ status: 'failure', message: 'Invalid QR Format' });
        }

        const booking = await Booking.findOne({ bookingId });
        if (!booking) {
            return res.status(404).json({ status: 'failure', message: 'Booking not found' });
        }

        // Validate Status
        if (booking.status === 'PARKED') {
            return res.status(400).json({ status: 'failure', message: 'Vehicle already inside' });
        }
        if (booking.status === 'COMPLETED' || booking.status === 'CANCELLED') {
            return res.status(400).json({ status: 'failure', message: 'Booking expired or cancelled' });
        }

        // Validate Time Window (Allow entry 15 mins before start)
        const now = new Date();
        const startTime = new Date(booking.startTime);
        const timeDiff = (startTime - now) / (1000 * 60); // minutes

        if (timeDiff > 15) {
            return res.status(400).json({ status: 'failure', message: 'Too early for entry' });
        }

        // Late Entry Logic? (Allow entry anytime after start, but before end)
        if (now > new Date(booking.endTime)) {
            return res.status(400).json({ status: 'failure', message: 'Booking time expired' });
        }

        // Entry Approved
        booking.status = 'PARKED';
        booking.entryTime = now;
        booking.gateEntryId = gateId;

        await booking.save();

        res.json({
            status: 'success',
            message: 'Access Granted',
            slot: booking.slot,
            vehicle: booking.vehicleNumber
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ status: 'error', message: err.message });
    }
};

// @desc    Scan Exit QR
// @route   POST /api/scan/exit
exports.scanExit = async (req, res) => {
    const { qrData, gateId } = req.body;

    try {
        // Parse QR Data
        let bookingId;
        try {
            const data = JSON.parse(qrData);
            bookingId = data.id;
        } catch (e) {
            return res.status(400).json({ status: 'failure', message: 'Invalid QR Format' });
        }

        const booking = await Booking.findOne({ bookingId });
        if (!booking) {
            return res.status(404).json({ status: 'failure', message: 'Booking not found' });
        }

        // Validate Status
        if (booking.status !== 'PARKED') {
            // Allow exit if CONFIRMED but never scanned entry? (Maybe manual override)
            // For strict mode:
            if (booking.status === 'COMPLETED') return res.status(400).json({ status: 'failure', message: 'Already exited' });
            // fallback for demo if entry scan skipped
            // booking.status = 'PARKED'; 
        }

        const now = new Date();
        const endTime = new Date(booking.endTime);

        // Calculate Overtime
        let overtimeMinutes = 0;
        let penalty = 0;

        if (now > endTime) {
            const diffMs = now - endTime;
            overtimeMinutes = Math.ceil(diffMs / (1000 * 60));
            // Penalty: ₹2 per minute overtime
            penalty = overtimeMinutes * 2;
        }

        // Update Booking
        booking.status = 'COMPLETED';
        booking.exitTime = now;
        booking.actualEndTime = now;
        booking.overtimeMinutes = overtimeMinutes;

        // If penalty, might need to trigger payment (skipped for now, just logging)
        if (penalty > 0) {
            booking.totalAmount += penalty; // Add to total
            // In real app, create new Razorpay order for penalty
        }

        // Brownie Points Reward (Early Exit?)
        // If exit 15 mins before end time
        if ((endTime - now) > (15 * 60 * 1000)) {
            booking.brownieEarned = 10;
        }

        await booking.save();

        res.json({
            status: 'success',
            message: 'Exit Approved',
            overtime: overtimeMinutes > 0 ? `${overtimeMinutes} mins` : 'None',
            penalty: penalty > 0 ? `₹${penalty}` : 'None',
            brownie: booking.brownieEarned > 0 ? `+${booking.brownieEarned}` : '0'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ status: 'error', message: err.message });
    }
};
