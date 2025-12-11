const Booking = require('../models/Booking');

const startScheduler = () => {
    console.log('📅 Scheduler Started: Checking for notifications and overtime every minute...');

    setInterval(async () => {
        try {
            const now = new Date();

            // 1. Check for Overtime Bookings
            // Status is PARKED but endTime has passed
            const overtimeBookings = await Booking.find({
                status: 'PARKED',
                endTime: { $lt: now },
                // Maybe add a flag 'isOvertime' to avoid repeated logs if we had one, 
                // but for now we just log or could update a field.
            });

            overtimeBookings.forEach(async (booking) => {
                // console.log(`⚠️ Overtime Alert: Booking ${booking.bookingId} exceeded time!`);
                // In a real app, apply penalty logic here or send urgent alert
            });

            // 2. Check for Upcoming Expiry (30 mins and 10 mins)
            // We need to find bookings where endTime is between now+29m and now+31m (approx)

            const thirtyMinStart = new Date(now.getTime() + 29 * 60000);
            const thirtyMinEnd = new Date(now.getTime() + 31 * 60000);

            const tenMinStart = new Date(now.getTime() + 9 * 60000);
            const tenMinEnd = new Date(now.getTime() + 11 * 60000);

            const bookings30 = await Booking.find({
                status: 'PARKED',
                endTime: { $gte: thirtyMinStart, $lte: thirtyMinEnd }
            });

            bookings30.forEach(b => {
                console.log(`🔔 Notification: Booking ${b.bookingId} expires in ~30 mins.`);
                // sendPushNotification(b.userId, "30 mins left!");
            });

            const bookings10 = await Booking.find({
                status: 'PARKED',
                endTime: { $gte: tenMinStart, $lte: tenMinEnd }
            });

            bookings10.forEach(b => {
                console.log(`🔔 Notification: Booking ${b.bookingId} expires in ~10 mins! Hurry up!`);
                // sendPushNotification(b.userId, "10 mins left!");
            });

        } catch (err) {
            console.error('Scheduler Error:', err);
        }
    }, 60000); // Run every 60 seconds
};

module.exports = startScheduler;
