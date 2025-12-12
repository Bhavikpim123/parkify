const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
let token = '';
let vehicleId = '';

const runTest = async () => {
    console.log('--- Starting Vehicle Registry Verification ---');

    // 1. Login
    try {
        console.log('\n[1] Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@parkify.com',
            password: 'password123'
        });
        token = loginRes.data.token;
        console.log('✅ Login Successful. Token obtained.');
    } catch (e) {
        console.error('❌ Login Failed:', e.message);
        process.exit(1);
    }

    // 2. Add Vehicle
    try {
        console.log('\n[2] Adding Vehicle (MH12AB1234)...');
        // Delete if exists first to make test idempotent-ish (optional, but good practice)
        // Skipping delete for simplicity, assuming uniqueness check will catch duplicates

        const addRes = await axios.post(`${API_URL}/vehicles`, {
            vehicleNumber: 'MH12AB1234',
            type: 'Car',
            modelName: 'Test Tesla'
        }, { headers: { Authorization: `Bearer ${token}` } });

        vehicleId = addRes.data._id;
        console.log('✅ Vehicle Added:', addRes.data.vehicleNumber);
    } catch (e) {
        if (e.response && e.response.status === 400 && e.response.data.message === 'Vehicle number already registered') {
            console.log('⚠️ Vehicle already exists. Fetching ID to continue...');
            // Verify list logic here then
        } else {
            console.error('❌ Add Vehicle Failed:', e.response ? e.response.data : e.message);
        }
    }

    // 3. List Vehicles
    try {
        console.log('\n[3] Listing Vehicles...');
        const listRes = await axios.get(`${API_URL}/vehicles`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log(`✅ Fetched ${listRes.data.length} vehicles.`);
        const found = listRes.data.find(v => v.vehicleNumber === 'MH12AB1234');
        if (found) {
            vehicleId = found._id;
            console.log('✅ Verified added vehicle is in list.');
        } else {
            console.error('❌ Vehicle not found in list.');
        }
    } catch (e) {
        console.error('❌ List Vehicles Failed:', e.message);
    }

    // 4. Test Limit (Optional - skip for speed unless current count is close to 5)

    // 5. Delete Vehicle
    if (vehicleId) {
        try {
            console.log(`\n[4] Deleting Vehicle ID: ${vehicleId}...`);
            await axios.delete(`${API_URL}/vehicles/${vehicleId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('✅ Vehicle Deleted Successfully.');
        } catch (e) {
            console.error('❌ Delete Vehicle Failed:', e.message);
        }
    }

    console.log('\n--- Verification Complete ---');
};

runTest();
