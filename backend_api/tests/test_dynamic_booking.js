const axios = require('axios');
const mongoose = require('mongoose');

// Helper to create date strings relative to now
const getRelTime = (hours) => {
    const d = new Date();
    d.setHours(d.getHours() + hours);
    return d.toISOString();
};

const runTest = async () => {
    console.log('--- Starting Dynamic Booking Verification ---');

    const parkingId = '675b331046903f5729792038';
    const userId = '60d0fe4f5311236168a109ca'; // Valid ObjectId format

    // 1. Book Slot 1: Now to Now+2hr
    const booking1 = {
        userId,
        parkingId,
        vehicleNumber: "MH-12-TEST-1",
        vehicleType: "car",
        startTime: getRelTime(0),
        endTime: getRelTime(2),
        bookingFor: "Self"
    };

    // 2. Book Slot 2: Now+1hr to Now+3hr (Overlaps with Slot 1)
    const booking2 = {
        userId,
        parkingId,
        vehicleNumber: "MH-12-GUEST-1",
        vehicleType: "car",
        startTime: getRelTime(1),
        endTime: getRelTime(3),
        bookingFor: "Guest Friend"
    };

    try {
        console.log('[1] Initiating Booking 1 (0h - 2h)...');
        // We need a valid parking ID. If hardcoded one fails, we might need to fetch one first.
        // For resilience, let's try to register a temp parking first or assume the one from previous test exists.
        // Actually, let's just use the register endpoint from previous test to get a fresh ID.

        // Register Temp Property
        const regRes = await axios.post('http://localhost:3000/api/parking/register', {
            name: "Dynamic Test Plaza",
            city: "Pune",
            address: "Test Addr",
            capacity: { car: 2, bike: 10 }, // SMALL CAPACITY to test limits easily
            price: { car: 10, bike: 5 },
            location: { type: 'Point', coordinates: [0, 0] }
        });
        const pid = regRes.data.property._id;
        console.log('   Created Temp Parking:', pid, 'Capacity: 2 Cars');

        booking1.parkingId = pid;
        booking2.parkingId = pid;

        // Booking 1
        const res1 = await axios.post('http://localhost:3000/api/book-slot', booking1);
        console.log('✅ Booking 1 Success:', res1.data.bookingId);

        // Confirm Booking 1 is confirmed (Mock Payment)
        await axios.post('http://localhost:3000/api/payment/verify', {
            razorpay_order_id: res1.data.orderId,
            razorpay_payment_id: 'pay_mock_1',
            razorpay_signature: 'mock_signature',
            bookingId: res1.data.bookingId
        });
        console.log('   Booking 1 Confirmed.');

        // Booking 2 (Should succeed, 1/2 slots taken)
        console.log('[2] Initiating Booking 2 (Overlapping 1h - 3h)...');
        const res2 = await axios.post('http://localhost:3000/api/book-slot', booking2);
        console.log('✅ Booking 2 Success:', res2.data.bookingId, '(Guest Booking)');

        // Confirm Booking 2
        await axios.post('http://localhost:3000/api/payment/verify', {
            razorpay_order_id: res2.data.orderId,
            razorpay_payment_id: 'pay_mock_2',
            razorpay_signature: 'mock_signature',
            bookingId: res2.data.bookingId
        });
        console.log('   Booking 2 Confirmed.');

        // 3. Book Slot 3: Now+0.5hr to Now+1.5hr (Overlaps with Both! Capacity is 2. Should FAIL 90% rule or Full)
        // 90% of 2 is 1.8 -> floor is 1. Online capacity is 1. 
        // Logic: capacity=2, online=1. 
        // Active bookings overlapping this window: Booking 1 (0-2) and Booking 2 (1-3).
        // At 0.5h-1.5h:
        // - Booking 1 overlaps (0-2) -> Count = 1.
        // - Booking 2 overlaps (1-3) -> Count = 1 (at 1.0h mark).
        // Wait, logic checks max overlap? 
        // MongoDB query checks "Is there ANY overlap".
        // Count({ ... overlaps ... }) will return 2.
        // 2 >= 1 (Online Cap). Should FAIL.

        console.log('[3] Initiating Booking 3 (Overlaps Both, Expect Failure due to Limit)...');
        const booking3 = {
            userId,
            parkingId: pid,
            vehicleNumber: "MH-12-FAIL-1",
            vehicleType: "car",
            startTime: getRelTime(0.5),
            endTime: getRelTime(1.5)
        };

        try {
            await axios.post('http://localhost:3000/api/book-slot', booking3);
            console.error('❌ Booking 3 Succeeded (Unexpected). Limit Check Failed.');
        } catch (e) {
            if (e.response && e.response.status === 400) {
                console.log('✅ Booking 3 Failed as expected:', e.response.data.error);
            } else {
                console.error('❌ Booking 3 Error (Unexpected type):', e.message);
            }
        }

    } catch (e) {
        console.error('❌ Test Failed:', e.message, e.response ? e.response.data : '');
    }
    console.log('--- Verification Complete ---');
};

runTest();
