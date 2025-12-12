const axios = require('axios');

const runTest = async () => {
    console.log('--- Starting Property Registration Verification ---');

    const payload = {
        name: "Test Integrated Mall Parking",
        city: "Pune",
        address: "123 Test Street, Near React Component",
        plot_area: 5000,
        landmarks: ["Hospital", "Metro Station", "Shopping Center"],
        capacity: { car: 100, bike: 50 },
        price: { car: 60, bike: 15 },
        ownerId: "owner_test_123",
        location: { type: 'Point', coordinates: [73.8567, 18.5204] }
    };

    try {
        console.log('[1] Registering Property...');
        const res = await axios.post('http://localhost:3000/api/parking/register', payload);
        console.log('✅ Property Registered:', res.data.message);

        const property = res.data.property;
        console.log('   ID:', property._id);
        console.log('   Address:', property.address);
        console.log('   Landmarks:', property.landmarks);

        if (property.address === payload.address &&
            property.landmarks.length === 3 &&
            property.landmarks.includes("Metro Station")) {
            console.log('✅ Verification Succcessful: Address and Landmarks preserved.');
        } else {
            console.error('❌ Verification Failed: Data mismatch.');
            console.log('Expected:', payload.address, payload.landmarks);
            console.log('Received:', property.address, property.landmarks);
        }

    } catch (e) {
        console.error('❌ Registration Failed:', e.response ? e.response.data : e.message);
    }
    console.log('--- Verification Complete ---');
};

runTest();
