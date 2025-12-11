const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';
let userToken = '';
let landownerToken = '';
let userId = '';
let landownerId = '';
let propertyId = '';
let bookingId = '';
let qrData = '';

const log = (msg, type = 'INFO') => console.log(`[${type}] ${msg}`);
const error = (msg) => console.error(`[ERROR] ${msg}`);

const runTest = async (name, fn) => {
    try {
        process.stdout.write(`TEST: ${name}... `);
        await fn();
        console.log('✅ PASS');
        return true;
    } catch (e) {
        console.log('❌ FAIL');
        if (e.response) {
            console.error(`[ERROR] Status: ${e.response.status}`);
            console.error(`[ERROR] Data: ${JSON.stringify(e.response.data)}`);
        } else {
            console.error(`[ERROR] ${e.message}`);
        }
        return false;
    }
};

const main = async () => {
    log('Starting E2E Verification Flow...');

    // 1. User Signup
    await runTest('User Signup', async () => {
        const email = `user_${Date.now()}@test.com`;
        const res = await axios.post(`${BASE_URL}/auth/register`, {
            name: 'Test User',
            email,
            password: 'password123',
            role: 'user'
        });
        userToken = res.data.token;
        userId = res.data._id;
        if (!userToken) throw new Error('No token returned');
    });

    // 2. Landowner Signup
    await runTest('Landowner Signup', async () => {
        const email = `owner_${Date.now()}@test.com`;
        const res = await axios.post(`${BASE_URL}/auth/register`, {
            name: 'Test Landowner',
            email,
            password: 'password123',
            role: 'landowner'
        });
        landownerToken = res.data.token;
        landownerId = res.data._id;
        if (!landownerToken) throw new Error('No token returned');
    });

    // 2.5 Fetch Landmark
    let landmarkId = '';
    await runTest('Fetch Landmark', async () => {
        // Force create to ensure valid ID
        const lRes = await axios.post(`${BASE_URL}/landmarks`, {
            name: 'Test Landmark ' + Date.now(),
            city: 'Pune',
            location: { type: 'Point', coordinates: [73.85, 18.52] },
            type: 'Mall'
        });
        landmarkId = lRes.data._id;
        console.log(`Landmark ID: ${landmarkId} (Type: ${typeof landmarkId}, Len: ${landmarkId.length})`);
        if (!landmarkId) throw new Error('No landmark ID found');
    });

    // 3. Add Property (Landowner)
    await runTest('Add Property', async () => {
        console.log('Using Landmark ID:', landmarkId);
        const res = await axios.post(`${BASE_URL}/parking/register`, {
            name: 'Test Plaza',
            city: 'Pune',
            plot_area: 5000,
            ownerId: landownerId,
            landmarkId: landmarkId.trim(),
            location: { type: 'Point', coordinates: [73.8567, 18.5204] }
        });
        // The response structure: { property: { _id: ... } }
        propertyId = res.data.property._id;
        if (!propertyId) throw new Error('No property ID returned');
    });

    // 4. Search Parking (User)
    await runTest('Search Parking', async () => {
        const res = await axios.get(`${BASE_URL}/parking?city=Pune`);
        const found = res.data.find(p => p._id === propertyId);
        if (!found) throw new Error('Created property not found in search');
    });

    // 5. Book Slot (User)
    await runTest('Book Slot', async () => {
        const res = await axios.post(`${BASE_URL}/book-slot`, {
            userId,
            parkingId: propertyId,
            vehicleNumber: 'MH12AB1234',
            vehicleType: 'car'
        });
        bookingId = res.data.bookingId; // This is the public ID e.g. BK-XYZ
        // We need the internal _id or the orderId for verification usually, 
        // but verifyPayment takes razorpay_order_id.
        // The init response gives: { orderId: ... }
        global.orderId = res.data.orderId;
        if (!bookingId) throw new Error('No booking ID returned');
    });

    // 6. Verify Payment (User)
    await runTest('Verify Payment', async () => {
        const res = await axios.post(`${BASE_URL}/payment/verify`, {
            razorpay_order_id: global.orderId,
            razorpay_payment_id: 'pay_mock_123',
            razorpay_signature: 'mock_signature',
            bookingId
        });
        qrData = res.data.qrData;
        console.log('QR Data:', qrData);
        if (!qrData) throw new Error('No QR Data returned');
    });

    // Wait for DB update
    await new Promise(r => setTimeout(r, 1000));

    // 7. My Bookings (User)
    await runTest('My Bookings', async () => {
        const res = await axios.get(`${BASE_URL}/bookings/my`, {
            headers: { Authorization: `Bearer ${userToken}` }
        });
        const booking = res.data.find(b => b.bookingId === bookingId);
        if (!booking) throw new Error('Booking not found in My Bookings');
        console.log('Booking Status:', booking.status);
        if (booking.status !== 'CONFIRMED') throw new Error(`Booking status mismatch: ${booking.status}`);
    });

    // 8. Landowner Stats (Landowner)
    await runTest('Landowner Stats', async () => {
        const res = await axios.get(`${BASE_URL}/landowner/stats?ownerId=${landownerId}`);
        if (res.data.totalBookings !== 1) throw new Error(`Expected 1 booking, got ${res.data.totalBookings}`);
    });

    // 9. Entry Scan (System/Guard)
    await runTest('Entry Scan', async () => {
        const res = await axios.post(`${BASE_URL}/entry/scan`, {
            qrData: qrData
        });
        console.log('Entry Scan Response:', res.data);
        if (res.data.status !== 'PARKED') throw new Error(`Status not updated to PARKED. Got: ${res.data.status}`);
    });

    // 10. Live View (Landowner)
    await runTest('Live View', async () => {
        const res = await axios.get(`${BASE_URL}/landowner/live-view?ownerId=${landownerId}`);
        const vehicle = res.data.find(v => v.vehicleNumber === 'MH12AB1234');
        if (!vehicle) throw new Error('Vehicle not found in Live View');
    });

    // 11. Exit Scan (System/Guard)
    await runTest('Exit Scan', async () => {
        const res = await axios.post(`${BASE_URL}/entry/scan`, {
            qrData: qrData
        });
        console.log('Exit Scan Response:', res.data);
        if (res.data.status !== 'COMPLETED') throw new Error(`Status not updated to COMPLETED. Got: ${res.data.status}`);
    });

    log('Verification Complete.');
};

main();
