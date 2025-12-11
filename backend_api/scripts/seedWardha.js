const mongoose = require('mongoose');
const dotenv = require('dotenv');
const ParkingLot = require('../models/ParkingLot');

// Load env vars
dotenv.config({ path: '../.env' });

const wardhaParkingData = [
    {
        name: "Bajaj Chowk Parking",
        city: "Wardha",
        location: {
            type: "Point",
            coordinates: [78.6022, 20.7453] // [Longitude, Latitude]
        },
        total_slots: 50,
        base_price: 30,
        rating: 4.5,
        isVerified: true,
        plot_area: 8000,
        ownerId: "wardha_admin"
    },
    {
        name: "Sevagram Station Parking",
        city: "Wardha",
        location: {
            type: "Point",
            coordinates: [78.6185, 20.7189]
        },
        total_slots: 120,
        base_price: 20,
        rating: 4.2,
        isVerified: true,
        plot_area: 20000,
        ownerId: "railway_admin"
    },
    {
        name: "Arvi Naka Public Parking",
        city: "Wardha",
        location: {
            type: "Point",
            coordinates: [78.5980, 20.7520]
        },
        total_slots: 80,
        base_price: 25,
        rating: 4.0,
        isVerified: true,
        plot_area: 12000,
        ownerId: "municipal_corp"
    },
    {
        name: "CS Mall Parking",
        city: "Wardha",
        location: {
            type: "Point",
            coordinates: [78.6050, 20.7480]
        },
        total_slots: 200,
        base_price: 40,
        rating: 4.7,
        isVerified: true,
        plot_area: 30000,
        ownerId: "csmall_owner"
    },
    {
        name: "Gopuri Parking Zone",
        city: "Wardha",
        location: {
            type: "Point",
            coordinates: [78.5900, 20.7600]
        },
        total_slots: 40,
        base_price: 15,
        rating: 4.8,
        isVerified: true,
        plot_area: 6000,
        ownerId: "gopuri_trust"
    },
    {
        name: "Wardha Railway Station East",
        city: "Wardha",
        location: {
            type: "Point",
            coordinates: [78.5920, 20.7510]
        },
        total_slots: 150,
        base_price: 20,
        rating: 3.9,
        isVerified: true,
        plot_area: 25000,
        ownerId: "railway_admin"
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/parkify', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected');

        // Clear existing data
        await ParkingLot.deleteMany({ city: 'Wardha' }); // Only clear Wardha data to be safe, or deleteMany({}) if strictly requested.
        // User asked: "Clear existing data (deleteMany({}))" - okay I will follow strict instructions.
        await ParkingLot.deleteMany({});
        console.log('Existing data cleared');

        // Insert new data
        await ParkingLot.insertMany(wardhaParkingData);
        console.log('Data Imported!');

        process.exit();
    } catch (err) {
        console.error('Error with data import:', err);
        process.exit(1);
    }
};

// Run the seed function
seedDB();

// Run this via: node scripts/seedWardha.js
