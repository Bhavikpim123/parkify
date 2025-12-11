const Booking = require('../models/Booking');
const ParkingLot = require('../models/ParkingLot');

exports.scanEntry = async (req, res) => {
    const { qrData } = req.body;

    try {
        // qrData is expected to be a JSON string or object containing bookingId
        let bookingId;
        if (typeof qrData === 'string') {
            try {
                const parsed = JSON.parse(qrData);
                bookingId = parsed.id;
            } catch (e) {
                bookingId = qrData; // Fallback if plain string
            }
        } else {
            bookingId = qrData.id;
        }

        const booking = await Booking.findOne({ bookingId });

        if (!booking) {
            return res.status(404).json({ error: 'Invalid Ticket' });
        }

        // --- EXIT LOGIC ---
        if (booking.status === 'PARKED') {
            const exitTime = new Date();
            const entryTime = booking.entryTime || new Date(); // Fallback
            const durationMs = exitTime - entryTime;
            const durationMinutes = Math.floor(durationMs / 60000);

            // Brownie Points & Overtime Logic
            const bookedEndTime = new Date(booking.endTime);
            const diffMs = bookedEndTime - exitTime;
            const diffMinutes = Math.floor(diffMs / 60000);

            let brownieEarned = 0;
            let brownieUsed = 0;
            let extraDue = 0;
            let message = 'Exit Allowed';

            const User = require('../models/User');
            const user = await User.findOne({ email: booking.userId }) || await User.findById(booking.userId);
            // Note: booking.userId might be email or ID depending on how we saved it. 
            // In initiateBooking we saved userId from req.body. 
            // If it's an ID, findById works. If email, findOne works. 
            // Ideally we should have consistent userId usage. Assuming ID for now if possible, but fallback to email.

            if (diffMinutes > 15) {
                // Early Exit (>15 mins early)
                // Convert unused time to points (e.g., 1 point per 10 mins)
                brownieEarned = Math.floor(diffMinutes / 10);
                message += ` (Early Bird! +${brownieEarned} Brownie Points)`;

                if (user) {
                    user.walletPoints = (user.walletPoints || 0) + brownieEarned;
                    await user.save();
                }
            } else if (diffMinutes < -15) {
                // Late Exit (>15 mins late)
                const overtimeMinutes = Math.abs(diffMinutes);
                const penaltyAmount = Math.ceil(overtimeMinutes / 60) * 50; // 50 per hour penalty

                extraDue = penaltyAmount;

                // Use Brownie Points to cover penalty
                if (user && user.walletPoints > 0) {
                    // 1 Point = 1 Rupee (Simple conversion)
                    const pointsToUse = Math.min(user.walletPoints, extraDue);
                    brownieUsed = pointsToUse;
                    extraDue -= pointsToUse;
                    user.walletPoints -= pointsToUse;
                    await user.save();

                    if (brownieUsed > 0) {
                        message += ` (Used ${brownieUsed} Points to reduce penalty)`;
                    }
                }

                if (extraDue > 0) {
                    message = `Overtime! Pay ₹${extraDue} at gate.`;
                }
            }

            booking.status = 'COMPLETED';
            booking.exitTime = exitTime;
            booking.brownieEarned = brownieEarned;
            booking.brownieUsed = brownieUsed;
            booking.lateArrivalsUsed = extraDue; // Using this field to store extraDue for now or add new field
            await booking.save();

            return res.json({
                status: 'success',
                type: 'EXIT',
                message: message,
                duration: `${durationMinutes} mins`,
                amountPaid: booking.totalAmount,
                extraDue: extraDue,
                brownieEarned,
                brownieUsed
            });
        }

        // --- ENTRY LOGIC ---
        if (booking.status === 'CONFIRMED') {
            booking.status = 'PARKED';
            booking.entryTime = new Date();
            await booking.save();

            return res.json({
                status: 'success',
                type: 'ENTRY',
                message: 'Entry Allowed',
                slot: booking.slot,
                vehicleNumber: booking.vehicleNumber
            });
        }

        if (booking.status === 'COMPLETED') {
            return res.status(400).json({ error: 'Ticket already used' });
        }

        return res.status(400).json({ error: 'Invalid Booking Status: ' + booking.status });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Scan failed' });
    }
};
