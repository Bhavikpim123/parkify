const Booking = require('../models/Booking');
const ParkingLot = require('../models/ParkingLot');
const axios = require('axios');

// Helper: Get Dynamic Price
const getDynamicPrice = async (basePrice, city) => {
    try {
        const currentHour = new Date().getHours();
        const response = await axios.post('http://ai_service:8000/predict', {
            hour: currentHour,
            location: city || 'Pune'
        }, { timeout: 2000 });

        const multiplier = response.data.multiplier || 1.0;
        return Math.round(basePrice * multiplier);
    } catch (error) {
        console.error('AI Service Error:', error.message);
        return basePrice;
    }
};

exports.createBooking = async (req, res) => {
    const { userId, parkingId, vehicleNumber } = req.body;

    try {
        const parkingLot = await ParkingLot.findById(parkingId);
        if (!parkingLot) {
            return res.status(404).json({ error: 'Parking lot not found' });
        }

        const finalPrice = await getDynamicPrice(parkingLot.base_price, parkingLot.city);
        const bookingId = 'BK-' + Math.random().toString(36).substr(2, 9).toUpperCase();
        const slot = 'A-' + Math.floor(Math.random() * 20 + 1);

        const newBooking = new Booking({
            bookingId,
            userId,
            parkingId,
            slot,
            vehicleNumber,
            totalAmount: finalPrice,
            status: 'CONFIRMED'
        });

        // Calculate Revenue Shares immediately for this demo (usually done on completion)
        const tax = finalPrice * 0.18;
        const netProfit = finalPrice - tax;
        const ownerShare = netProfit * (parkingLot.revenueSharePercentage / 100);
        const platformFee = netProfit - ownerShare;

        newBooking.taxAmount = tax;
        newBooking.ownerShare = ownerShare;
        newBooking.platformFee = platformFee;

        await newBooking.save();

        res.status(201).json({
            message: 'Slot booked successfully',
            bookingId,
            slot,
            price: finalPrice,
            vehicleNumber
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Booking failed' });
    }
};

exports.registerProperty = async (req, res) => {
    try {
        const { name, city, address, plot_area, ownerId, location } = req.body;

        // Automated Calculation Logic
        // Assumption: 150 sq ft per car slot (including maneuvering space)
        const total_slots = Math.floor(plot_area / 150);

        // Mock Base Price Logic based on City
        let base_price = 40; // Default
        if (city.toLowerCase() === 'mumbai') base_price = 80;
        if (city.toLowerCase() === 'pune') base_price = 50;
        if (city.toLowerCase() === 'bangalore') base_price = 70;

        const newProperty = new ParkingLot({
            name,
            city,
            address,
            plot_area,
            total_slots,
            base_price,
            ownerId,
            location,
            isVerified: true // Auto-verify for demo
        });

        await newProperty.save();
        res.status(201).json({
            message: 'Property registered successfully',
            property: newProperty,
            details: {
                calculated_slots: total_slots,
                base_price: base_price
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getOwnerProperties = async (req, res) => {
    const { ownerId } = req.query;
    if (!ownerId) return res.status(400).json({ error: 'Owner ID required' });

    try {
        const properties = await ParkingLot.find({ ownerId }).sort({ createdAt: -1 });
        res.json(properties);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getLandownerStats = async (req, res) => {
    const { ownerId } = req.query;
    if (!ownerId) return res.status(400).json({ error: 'Owner ID required' });

    try {
        // Find all parking lots owned by this user
        const parkingLots = await ParkingLot.find({ ownerId });
        const parkingLotIds = parkingLots.map(p => p._id);

        // Aggregate stats
        const stats = await Booking.aggregate([
            { $match: { parkingId: { $in: parkingLotIds } } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$ownerShare' },
                    totalBookings: { $count: {} }
                }
            }
        ]);

        // Mocking daily/weekly for now as we don't have historical data
        const totalRevenue = stats.length > 0 ? stats[0].totalRevenue : 0;
        const totalBookings = stats.length > 0 ? stats[0].totalBookings : 0;

        res.json({
            todayRevenue: totalRevenue * 0.1, // Mock
            weekRevenue: totalRevenue * 0.5, // Mock
            monthRevenue: totalRevenue,
            totalBookings
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
};
