const mongoose = require('mongoose');
const ParkingLot = require('./models/ParkingLot');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/parkify';

const cities = [
    {
        name: 'Hinganghat',
        coords: [78.83, 20.56], // Approx long, lat
        places: ['Main Market Parking', 'Railway Station East', 'Bus Stand Public Parking', 'City Garden Slots', 'Old Town Square']
    },
    {
        name: 'Pune',
        coords: [73.85, 18.52],
        places: ['Phoenix Mall Parking', 'FC Road Public Parking', 'Deccan Gymkhana Slots', 'Amanora Town Centre', 'Magarpatta City Parking', 'Pune Station West']
    },
    {
        name: 'Mumbai',
        coords: [72.87, 19.07],
        places: ['Gateway of India Parking', 'Colaba Causeway Slots', 'Bandra Kurla Complex (BKC)', 'Infinity Mall Malad', 'Juhu Beach Public Parking', 'Dadar Station East']
    },
    {
        name: 'Nagpur',
        coords: [79.08, 21.14],
        places: ['Sitabuldi Main Road', 'Empress Mall Parking', 'Nagpur Station West', 'Ambazari Lake Parking', 'Futala Lake Slots', 'Sadar Bazar Parking']
    }
];

const getRandomFloat = (min, max) => (Math.random() * (max - min) + min).toFixed(1);
const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const seedDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to DB for seeding...');

        await ParkingLot.deleteMany({});
        console.log('Cleared existing data.');

        const parkingLots = [];

        cities.forEach(city => {
            city.places.forEach(placeName => {
                // Add small random variation to coordinates to spread them out slightly
                const lng = city.coords[0] + (Math.random() - 0.5) * 0.05;
                const lat = city.coords[1] + (Math.random() - 0.5) * 0.05;

                parkingLots.push({
                    name: placeName,
                    city: city.name,
                    location: {
                        type: 'Point',
                        coordinates: [lng, lat]
                    },
                    total_slots: getRandomInt(20, 150),
                    base_price: getRandomInt(20, 100),
                    image_url: `https://placehold.co/600x400?text=${encodeURIComponent(placeName)}`,
                    rating: parseFloat(getRandomFloat(3.5, 5.0))
                });
            });
        });

        await ParkingLot.insertMany(parkingLots);
        console.log(`Seeded ${parkingLots.length} parking lots.`);

        mongoose.connection.close();
        console.log('Connection closed.');
    } catch (err) {
        console.error('Seeding error:', err);
        process.exit(1);
    }
};

seedDB();
