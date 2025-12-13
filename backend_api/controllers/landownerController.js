const Booking = require('../models/Booking');
const ParkingLot = require('../models/ParkingLot');
const User = require('../models/User');

// @desc    Get Landowner Stats (Revenue, Bookings)
// @route   GET /api/landowner/stats
exports.getLandownerStats = async (req, res) => {
    const { ownerId } = req.query;
    if (!ownerId) return res.status(400).json({ error: 'Owner ID required' });

    try {
        const parkingLots = await ParkingLot.find({ ownerId });
        const parkingLotIds = parkingLots.map(p => p._id);

        const now = new Date();
        const startOfDay = new Date(new Date().setHours(0, 0, 0, 0));
        const startOfWeek = new Date(new Date().setDate(new Date().getDate() - new Date().getDay()));
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

        const getRevenue = async (startDate) => {
            const stats = await Booking.aggregate([
                {
                    $match: {
                        parkingId: { $in: parkingLotIds },
                        createdAt: { $gte: startDate },
                        status: { $in: ['CONFIRMED', 'COMPLETED'] }
                    }
                },
                { $group: { _id: null, total: { $sum: '$ownerShare' } } }
            ]);
            return stats.length > 0 ? stats[0].total : 0;
        };

        const todayRevenue = await getRevenue(startOfDay);
        const weekRevenue = await getRevenue(startOfWeek);
        const monthRevenue = await getRevenue(startOfMonth);
        const totalBookings = await Booking.countDocuments({ parkingId: { $in: parkingLotIds } });

        res.json({
            todayRevenue,
            weekRevenue,
            monthRevenue,
            totalBookings
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
};

// @desc    Get Live View of Parked Vehicles
// @route   GET /api/landowner/live-view
exports.getLiveView = async (req, res) => {
    const { ownerId } = req.query;
    if (!ownerId) return res.status(400).json({ error: 'Owner ID required' });

    try {
        const parkingLots = await ParkingLot.find({ ownerId });
        const parkingLotIds = parkingLots.map(p => p._id);

        const liveVehicles = await Booking.find({
            parkingId: { $in: parkingLotIds },
            status: 'PARKED'
        }).populate('parkingId', 'name');

        res.json(liveVehicles);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// @desc    Get Owner Properties
// @route   GET /api/landowner/properties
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

// @desc    Get Single Property
// @route   GET /api/landowner/properties/:id
exports.getPropertyById = async (req, res) => {
    try {
        const property = await ParkingLot.findById(req.params.id);
        if (!property) return res.status(404).json({ error: 'Property not found' });
        res.json(property);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// @desc    Update Property
// @route   PUT /api/landowner/properties/:id
exports.updateProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const property = await ParkingLot.findByIdAndUpdate(id, updates, { new: true });

        if (!property) {
            return res.status(404).json({ error: 'Property not found' });
        }

        res.json({ message: 'Property updated successfully', property });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// @desc    Delete Property
// @route   DELETE /api/landowner/properties/:id
exports.deleteProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const property = await ParkingLot.findById(id);

        if (!property) {
            return res.status(404).json({ error: 'Property not found' });
        }

        await property.deleteOne();
        res.json({ message: 'Property removed' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// @desc    Get Detailed Analytics (Hourly Traffic, Revenue Split)
// @route   GET /api/landowner/analytics
exports.getAnalytics = async (req, res) => {
    const { ownerId } = req.query;
    if (!ownerId) return res.status(400).json({ error: 'Owner ID required' });

    try {
        const parkingLots = await ParkingLot.find({ ownerId });
        const parkingLotIds = parkingLots.map(p => p._id);

        // Mock Hourly Traffic (Real implementation needs aggregation by hour)
        const hourlyTraffic = [
            { time: '06:00', cars: Math.floor(Math.random() * 20), bikes: Math.floor(Math.random() * 10) },
            { time: '09:00', cars: Math.floor(Math.random() * 50), bikes: Math.floor(Math.random() * 30) },
            { time: '12:00', cars: Math.floor(Math.random() * 40), bikes: Math.floor(Math.random() * 20) },
            { time: '15:00', cars: Math.floor(Math.random() * 35), bikes: Math.floor(Math.random() * 15) },
            { time: '18:00', cars: Math.floor(Math.random() * 60), bikes: Math.floor(Math.random() * 40) },
            { time: '21:00', cars: Math.floor(Math.random() * 30), bikes: Math.floor(Math.random() * 10) },
        ];

        // Revenue Source (Online vs Walk-in)
        // In real app, check booking source field (if exists)
        const onlineCount = await Booking.countDocuments({ parkingId: { $in: parkingLotIds }, status: { $in: ['CONFIRMED', 'COMPLETED'] } });
        const walkInCount = Math.floor(onlineCount * 0.4); // Mock walk-in as 40% of online

        const revenueSource = [
            { name: 'Online Booking', value: onlineCount },
            { name: 'Walk-in', value: walkInCount },
        ];

        res.json({ hourlyTraffic, revenueSource });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// @desc    Get Customers List
// @route   GET /api/landowner/customers
exports.getCustomers = async (req, res) => {
    const { ownerId } = req.query;
    if (!ownerId) return res.status(400).json({ error: 'Owner ID required' });

    try {
        const parkingLots = await ParkingLot.find({ ownerId });
        const parkingLotIds = parkingLots.map(p => p._id);

        // Find unique users who booked
        const bookings = await Booking.find({ parkingId: { $in: parkingLotIds } }).populate('userId', 'name email');

        const customerMap = {};
        bookings.forEach(b => {
            if (b.userId) {
                if (!customerMap[b.userId._id]) {
                    customerMap[b.userId._id] = {
                        id: b.userId._id,
                        name: b.userId.name,
                        email: b.userId.email,
                        bookings: 0,
                        spent: 0,
                        status: 'Bronze' // Default
                    };
                }
                customerMap[b.userId._id].bookings += 1;
                customerMap[b.userId._id].spent += b.totalAmount;
            }
        });

        const customers = Object.values(customerMap).map(c => {
            // Determine Loyalty Status
            if (c.bookings > 20) c.status = 'Platinum';
            else if (c.bookings > 10) c.status = 'Gold';
            else if (c.bookings > 5) c.status = 'Silver';

            c.spent = `₹${c.spent}`;
            return c;
        });

        res.json(customers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
