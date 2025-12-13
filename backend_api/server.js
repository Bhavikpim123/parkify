const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const connectDB = async () => {
    try {
        let mongoUri = process.env.MONGO_URI;

        if (!mongoUri || mongoUri.includes('mongo:27017') || mongoUri.includes('localhost')) {
            console.log('Using In-Memory MongoDB (No Docker/Local Mongo detected)');
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongod = await MongoMemoryServer.create();
            mongoUri = mongod.getUri();
            console.log('In-Memory Mongo URI:', mongoUri);
        }

        await mongoose.connect(mongoUri, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected');
        await seedData();
    } catch (err) {
        console.error('MongoDB Connection Error:', err);
        setTimeout(connectDB, 5000); // Retry after 5 seconds
    }
};

const seedData = async () => {
    try {
        const count = await ParkingLot.countDocuments();
        if (count === 0) {
            console.log('Seeding Initial Data...');
            const Landmark = require('./models/Landmark');

            // Create Landmark
            const landmark = await Landmark.create({
                name: 'Phoenix Market City',
                city: 'Pune',
                location: { type: 'Point', coordinates: [73.9167, 18.5626] },
                type: 'Mall'
            });

            // Create Parking Lot
            await ParkingLot.create({
                name: 'Phoenix Mall Parking',
                city: 'Pune',
                location: { type: 'Point', coordinates: [73.9167, 18.5626] },
                capacity: { car: 50, bike: 20 },
                price: { car: 40, bike: 10 },
                base_price: 40,
                total_slots: 70,
                landmark: landmark._id,
                image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Phoenix_Market_City_Pune.jpg/1200px-Phoenix_Market_City_Pune.jpg',
                rating: 4.5,
                isVerified: true
            });
            // Create Default User
            const User = require('./models/User');
            const bcrypt = require('bcryptjs');
            const hashedPassword = await bcrypt.hash('password123', 10);

            await User.create({
                name: 'Admin Landowner',
                email: 'admin@parkify.com',
                password: hashedPassword,
                role: 'landowner'
            });
            console.log('Default User Seeded: admin@parkify.com / password123');

            console.log('Data Seeded Successfully');
        }
    } catch (err) {
        console.error('Seeding Failed:', err);
    }
};

connectDB();

// Models
const ParkingLot = require('./models/ParkingLot');
const bookingController = require('./controllers/bookingController');
const landmarkController = require('./controllers/landmarkController');
const landownerController = require('./controllers/landownerController');

// Routes
app.get('/', (req, res) => {
    res.json({ status: 'Parkify API running', db_status: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

app.get('/api/cities', async (req, res) => {
    try {
        const cities = await ParkingLot.distinct('city');
        res.json(cities);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Landmark Routes
app.get('/api/landmarks', landmarkController.getLandmarks);
app.post('/api/landmarks', landmarkController.createLandmark);


app.get('/api/parking', bookingController.getNearbyParking);

// Booking Routes
app.get('/api/parking/price', bookingController.checkPrice);
app.post('/api/book-slot', bookingController.initiateBooking);
app.post('/api/parking/verify', bookingController.verifyPayment);
app.post('/api/scan/entry', require('./controllers/scanController').scanEntry);
app.post('/api/scan/exit', require('./controllers/scanController').scanExit);
app.post('/api/parking/register', bookingController.registerProperty);
app.get('/api/landowner/stats', landownerController.getLandownerStats);
app.get('/api/landowner/live-view', landownerController.getLiveView);
app.get('/api/landowner/properties', landownerController.getOwnerProperties);
app.get('/api/landowner/properties/:id', landownerController.getPropertyById);
app.put('/api/landowner/properties/:id', require('./middleware/authMiddleware').protect, landownerController.updateProperty);
app.delete('/api/landowner/properties/:id', require('./middleware/authMiddleware').protect, landownerController.deleteProperty);
app.get('/api/landowner/analytics', landownerController.getAnalytics);
app.get('/api/landowner/customers', landownerController.getCustomers);

// Auth Routes
const authController = require('./controllers/authController');
app.post('/api/auth/register', authController.registerUser);
app.post('/api/auth/login', authController.loginUser);
app.get('/api/auth/me', require('./middleware/authMiddleware').protect, authController.getMe);
app.put('/api/auth/profile', require('./middleware/authMiddleware').protect, authController.updateProfile);
app.put('/api/auth/change-password', require('./middleware/authMiddleware').protect, authController.changePassword);
app.get('/api/bookings/my', require('./middleware/authMiddleware').protect, bookingController.getUserBookings);
app.post('/api/bookings/cancel', require('./middleware/authMiddleware').protect, bookingController.cancelBooking);
app.post('/api/bookings/extend', require('./middleware/authMiddleware').protect, bookingController.extendBooking);

// Vehicle Routes
const vehicleController = require('./controllers/vehicleController');
app.get('/api/vehicles', require('./middleware/authMiddleware').protect, vehicleController.getUserVehicles);
app.post('/api/vehicles', require('./middleware/authMiddleware').protect, vehicleController.addVehicle);
app.put('/api/vehicles/:id', require('./middleware/authMiddleware').protect, vehicleController.updateVehicle);
app.delete('/api/vehicles/:id', require('./middleware/authMiddleware').protect, vehicleController.deleteVehicle);

// Start Scheduler
require('./utils/scheduler')();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
