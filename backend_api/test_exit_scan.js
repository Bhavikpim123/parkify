const axios = require('axios');
const mongoose = require('mongoose');

const BASE_URL = 'http://localhost:3000/api';

async function runTest() {
    try {
        // 1. Register a new user to ensure valid credentials
        console.log('Registering new user...');
        const email = `testuser_${Date.now()}@parkify.com`;
        const password = 'password123';

        try {
            const regRes = await axios.post(`${BASE_URL}/auth/register`, {
                name: 'Test User',
                email,
                password,
                role: 'user'
            });
            var token = regRes.data.token;
            var userId = regRes.data._id;
            console.log('Registered as:', regRes.data.name);
        } catch (e) {
            // If registration fails (e.g. exists), try login
            console.log('Registration failed, trying login...');
            const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
                email,
                password
            });
            var token = loginRes.data.token;
            var userId = loginRes.data._id;
            console.log('Logged in as:', loginRes.data.name);
        }

        // 2. Get a Parking Lot
        console.log('Fetching Parking Lots...');
        const parkingRes = await axios.get(`${BASE_URL}/parking?lat=18.5626&lng=73.9167`);
        const parkingId = parkingRes.data[0]._id;
        console.log('Using Parking Lot ID:', parkingId);

        // --- TEST CASE 1: EARLY EXIT (Brownie Points) ---
        console.log('\n--- TEST CASE 1: EARLY EXIT ---');
        const bookingId1 = `TEST_EARLY_${Date.now()}`;
        // Create Booking (Mocking the DB insertion directly or via API if possible)
        // Since initiateBooking requires payment flow, we'll hit the API but might need to mock payment verification
        // For simplicity, let's use the API and assume we can verify it.

        // Actually, let's just insert a booking directly into DB for testing logic if we had DB access, 
        // but here we are testing API. So let's use the API.

        // Step 1: Initiate
        const initRes = await axios.post(`${BASE_URL}/book-slot`, {
            userId,
            parkingId,
            vehicleNumber: 'MH12AB1234',
            vehicleType: 'car'
        });
        console.log('Booking Initiated:', initRes.data.bookingId);

        // Step 2: Verify Payment (Mock)
        await axios.post(`${BASE_URL}/parking/verify`, {
            razorpay_order_id: initRes.data.orderId,
            razorpay_payment_id: 'pay_mock_123',
            razorpay_signature: 'mock_signature',
            bookingId: initRes.data.bookingId
        });
        console.log('Booking Confirmed');

        // Step 3: Entry Scan
        await axios.post(`${BASE_URL}/scan/entry`, { bookingId: initRes.data.bookingId });
        console.log('Entry Scanned');

        // Step 4: Exit Scan (Immediate - Early)
        const exitRes1 = await axios.post(`${BASE_URL}/scan/exit`, { bookingId: initRes.data.bookingId });
        console.log('Exit Result:', exitRes1.data.message);
        console.log('Brownie Earned:', exitRes1.data.brownieEarned);


        // --- TEST CASE 2: LATE EXIT (Penalty) ---
        console.log('\n--- TEST CASE 2: LATE EXIT ---');
        // We need to simulate a booking that started in the past. 
        // Since we can't easily manipulate time via API, we might need a backdoor or just rely on logic review.
        // OR, we can update the booking in DB directly if we run this script with mongoose connection.

        // Let's try to connect to DB to manipulate time.
        require('dotenv').config();
        await mongoose.connect(process.env.MONGO_URI);
        // Wait for connection...

        // Create a dummy booking directly in DB
        const Booking = require('./models/Booking');
        const lateBookingId = `TEST_LATE_${Date.now()}`;
        const pastTime = new Date(Date.now() - 2 * 60 * 60 * 1000); // 2 hours ago
        const endTime = new Date(Date.now() - 1 * 60 * 60 * 1000); // Ended 1 hour ago (1 hr overtime)

        const lateBooking = await Booking.create({
            bookingId: lateBookingId,
            userId,
            parkingId,
            vehicleNumber: 'MH12XY9876',
            status: 'PARKED',
            startTime: pastTime,
            endTime: endTime,
            totalAmount: 50,
            entryTime: pastTime
        });
        console.log('Created Past Booking directly in DB:', lateBookingId);

        // Step 4: Exit Scan (Late)
        const exitRes2 = await axios.post(`${BASE_URL}/scan/exit`, { bookingId: lateBookingId });
        console.log('Exit Result:', exitRes2.data.message);
        console.log('Penalty:', exitRes2.data.penalty);
        console.log('Wallet Balance:', exitRes2.data.walletBalance);

    } catch (err) {
        console.error('Test Failed:', err.response ? err.response.data : err.message);
    } finally {
        await mongoose.disconnect();
    }
}

runTest();
