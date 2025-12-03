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
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://mongo:27017/parkify', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected');
    } catch (err) {
        console.error('MongoDB Connection Error:', err);
        setTimeout(connectDB, 5000); // Retry after 5 seconds
    }
};
connectDB();

// Models
const ParkingLot = require('./models/ParkingLot');
const bookingController = require('./controllers/bookingController');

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

app.get('/api/parking', async (req, res) => {
    const { city } = req.query;
    try {
        let query = {};
        if (city) {
            query.city = city;
        }
        const parkingLots = await ParkingLot.find(query).sort({ rating: -1 });
        res.json(parkingLots);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Booking Routes
app.post('/api/book-slot', bookingController.createBooking);
app.post('/api/parking/register', bookingController.registerProperty);
app.get('/api/landowner/stats', bookingController.getLandownerStats);
app.get('/api/landowner/properties', bookingController.getOwnerProperties);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
