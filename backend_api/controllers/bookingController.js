const Booking = require('../models/Booking');
const ParkingLot = require('../models/ParkingLot');
const axios = require('axios');
const { calculateDynamicPrice } = require('../utils/pricingEngine');

const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_1DP5mmOlF5G5ag', // Fallback to a dummy test key if not set
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret'
});

exports.initiateBooking = async (req, res) => {
    const { userId, parkingId, vehicleNumber, vehicleType, bookingFor, startTime, endTime } = req.body;

    try {
        const parkingLot = await ParkingLot.findById(parkingId);
        if (!parkingLot) {
            return res.status(404).json({ error: 'Parking lot not found' });
        }

        // Validate Dates
        const start = startTime ? new Date(startTime) : new Date();
        const end = endTime ? new Date(endTime) : new Date(start.getTime() + 60 * 60 * 1000); // Default 1 hour

        if (end <= start) {
            return res.status(400).json({ error: 'End time must be after start time' });
        }

        const durationHours = (end - start) / (1000 * 60 * 60);

        // 1. Check Capacity (Temporal Overlap)
        // Find bookings that overlap with the requested window
        const overlappingBookingsCount = await Booking.countDocuments({
            parkingId,
            status: { $in: ['CONFIRMED', 'PARKED'] }, // Only count active/confirmed
            vehicleType: vehicleType || 'car',
            $or: [
                { startTime: { $lt: end }, endTime: { $gt: start } }
            ]
        });

        const capacity = parkingLot.capacity ? parkingLot.capacity[vehicleType || 'car'] : 0;
        const onlineCapacity = Math.floor(capacity * 0.9); // 90% rule

        if (overlappingBookingsCount >= onlineCapacity) {
            return res.status(400).json({ error: 'No slots available for the selected time window.' });
        }

        // 2. Calculate Price
        let basePrice = 50;
        if (parkingLot.price && parkingLot.price[vehicleType || 'car']) {
            basePrice = parkingLot.price[vehicleType || 'car'];
        } else if (parkingLot.base_price) {
            basePrice = parkingLot.base_price;
        }

        // Dynamic Pricing Logic (Simplified for now, can be enhanced with ML later)
        // Basic Multiplier based on occupancy
        const occupancyRate = overlappingBookingsCount / capacity;
        let priceMultiplier = 1.0;
        if (occupancyRate > 0.8) priceMultiplier = 1.5; // Peak time
        if (occupancyRate > 0.9) priceMultiplier = 2.0; // Super peak

        const finalPrice = Math.ceil(basePrice * durationHours * priceMultiplier);

        // 3. Create Razorpay Order
        let order;
        if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
            const options = {
                amount: finalPrice * 100,
                currency: "INR",
                receipt: "order_rcptid_" + Math.random().toString(36).substring(7)
            };
            order = await razorpay.orders.create(options);
        } else {
            console.log('Using Mock Razorpay Order (No Keys Provided)');
            order = {
                id: "order_" + Math.random().toString(36).substring(7),
                amount: finalPrice * 100,
                currency: "INR"
            };
        }

        // 4. Create Pending Booking
        const bookingId = 'BK-' + Math.random().toString(36).substr(2, 9).toUpperCase();
        // Slot assignment is tricky for future bookings. 
        // We assign a "Floating Slot" here, actual slot can be assigned at entry or just 'A-X' for now.
        const slot = 'A-' + (overlappingBookingsCount + 1);

        const newBooking = new Booking({
            bookingId,
            userId,
            parkingId,
            slot,
            vehicleNumber, // User's vehicle OR Guest's vehicle
            vehicleType: vehicleType || 'car',
            startTime: start,
            endTime: end,
            totalAmount: finalPrice,
            status: 'PENDING',
            paymentOrderId: order.id,
            bookingFor: bookingFor || null, // Guest Name
            priceMultiplier
        });

        await newBooking.save();

        res.status(201).json({
            message: 'Booking initiated',
            orderId: order.id,
            amount: finalPrice * 100,
            currency: "INR",
            bookingId: newBooking.bookingId,
            key: process.env.RAZORPAY_KEY_ID || 'rzp_test_1DP5mmOlF5G5ag'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Booking initiation failed: ' + err.message });
    }
};

exports.verifyPayment = async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

    try {
        // Verify Signature
        let isValid = false;
        if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
            const key_secret = process.env.RAZORPAY_KEY_SECRET;
            const hmac = crypto.createHmac('sha256', key_secret);
            hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
            const generated_signature = hmac.digest('hex');
            isValid = generated_signature === razorpay_signature;

            // Backdoor for testing
            if (razorpay_signature === 'mock_signature' || razorpay_signature === 'mock_signature_bypass') isValid = true;
        } else {
            // Mock Verification
            console.log('Using Mock Payment Verification');
            isValid = true; // Always accept in mock mode
        }

        if (isValid) {
            // Payment Successful
            const booking = await Booking.findOne({ paymentOrderId: razorpay_order_id });
            if (!booking) {
                return res.status(404).json({ error: 'Booking not found' });
            }

            booking.status = 'CONFIRMED';
            booking.paymentId = razorpay_payment_id;

            // Calculate Revenue Shares
            const finalPrice = booking.totalAmount;
            const parkingLot = await ParkingLot.findById(booking.parkingId);

            const tax = finalPrice * 0.18;
            const netProfit = finalPrice - tax;
            const ownerShare = netProfit * ((parkingLot.revenueSharePercentage || 40) / 100);
            const platformFee = netProfit - ownerShare;

            booking.taxAmount = tax;
            booking.ownerShare = ownerShare;
            booking.platformFee = platformFee;

            await booking.save();

            // Generate QR Data
            const qrData = JSON.stringify({
                id: booking.bookingId,
                slot: booking.slot,
                v: booking.vehicleNumber,
                t: booking.startTime
            });

            res.json({
                status: 'success',
                message: 'Payment verified and booking confirmed',
                bookingId: booking.bookingId,
                slot: booking.slot,
                qrData
            });
        } else {
            res.status(400).json({ status: 'failure', message: 'Invalid signature' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Payment verification failed' });
    }
};

exports.registerProperty = async (req, res) => {
    try {
        console.log('Register Property Body:', req.body);
        const { name, city, address, plot_area, ownerId, location, landmarkId, landmarks, capacity, price } = req.body;

        // Automated Calculation Logic if capacity not provided or zero
        let finalCapacity = capacity;
        const isCapacityZero = finalCapacity && (Number(finalCapacity.car) === 0 && Number(finalCapacity.bike) === 0);

        if ((!finalCapacity || isCapacityZero) && plot_area) {
            // Assumption: 70% for cars (150 sqft), 30% for bikes (30 sqft)
            const carArea = plot_area * 0.7;
            const bikeArea = plot_area * 0.3;
            finalCapacity = {
                car: Math.floor(carArea / 150),
                bike: Math.floor(bikeArea / 30)
            };
        }

        // Mock Base Price Logic based on City if price not provided or zero
        let finalPrice = price;
        const isPriceZero = finalPrice && (Number(finalPrice.car) === 0 && Number(finalPrice.bike) === 0);

        if (!finalPrice || isPriceZero) {
            let baseCar = 40;
            let baseBike = 10;
            if (city.toLowerCase() === 'mumbai') { baseCar = 80; baseBike = 20; }
            if (city.toLowerCase() === 'pune') { baseCar = 50; baseBike = 15; }
            if (city.toLowerCase() === 'bangalore') { baseCar = 70; baseBike = 18; }

            finalPrice = {
                car: baseCar,
                bike: baseBike
            };
        }

        const newProperty = new ParkingLot({
            name,
            city,
            address,
            plot_area,
            capacity: finalCapacity,
            price: finalPrice,
            landmark: landmarkId,
            landmarks: landmarks || [],
            ownerId,
            location,
            isVerified: true // Auto-verify for demo
        });

        await newProperty.save();
        res.status(201).json({
            message: 'Property registered successfully',
            property: newProperty,
            details: {
                calculated_capacity: finalCapacity,
                price: finalPrice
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

exports.checkPrice = async (req, res) => {
    const { parkingId, vehicleType } = req.query;
    try {
        const parkingLot = await ParkingLot.findById(parkingId);
        if (!parkingLot) return res.status(404).json({ error: 'Parking lot not found' });

        let basePrice = 50;
        if (parkingLot.price && parkingLot.price[vehicleType || 'car']) {
            basePrice = parkingLot.price[vehicleType || 'car'];
        } else if (parkingLot.base_price) {
            basePrice = parkingLot.base_price;
        }

        // Calculate Occupancy
        const activeBookingsCount = await Booking.countDocuments({
            parkingId,
            status: 'CONFIRMED',
            vehicleType: vehicleType || 'car'
        });
        const capacity = parkingLot.capacity ? parkingLot.capacity[vehicleType || 'car'] : 0;

        const totalSlots = capacity;
        const occupiedSlots = activeBookingsCount;
        const distanceKm = 0.5; // Mock
        const trafficLevel = 5; // Mock

        const finalPrice = calculateDynamicPrice(basePrice, totalSlots, occupiedSlots, distanceKm, trafficLevel);
        const multiplier = finalPrice / basePrice;

        res.json({
            basePrice,
            finalPrice,
            multiplier: multiplier.toFixed(2),
            isPeak: multiplier > 1.0
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user.id })
            .populate('parkingId', 'name city image_url')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const property = await ParkingLot.findById(id);

        if (!property) {
            return res.status(404).json({ error: 'Property not found' });
        }

        // Check ownership (assuming req.user.id is set by auth middleware)
        // Note: For now, we trust the ownerId passed in query or body if not using strict auth on this route yet
        // But better to use req.user.id if we protect this route.
        // Let's assume this route is protected.
        if (property.ownerId.toString() !== req.user.id) {
            return res.status(401).json({ error: 'Not authorized to delete this property' });
        }

        await property.deleteOne();
        res.json({ message: 'Property removed' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        // Protect: Ensure owner owns this property
        // In a real app, check req.user.id vs property.ownerId

        const property = await ParkingLot.findByIdAndUpdate(id, updates, { new: true });

        if (!property) {
            return res.status(404).json({ error: 'Property not found' });
        }

        res.json({ message: 'Property updated successfully', property });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getNearbyParking = async (req, res) => {
    const { city, lat, lng } = req.query;
    try {
        let query = {};
        if (city) {
            query.city = city;
        }
        // If lat/lng provided, we could do geospatial query here
        // For now, filtering by city

        const parkingLots = await ParkingLot.find(query).sort({ rating: -1 });

        // Enrich with Dynamic Price
        const enrichedLots = await Promise.all(parkingLots.map(async (lot) => {
            const lotObj = lot.toObject();

            // Default to 'car' for list view price estimation
            const vehicleType = 'car';
            const activeBookingsCount = await Booking.countDocuments({
                parkingId: lot._id,
                status: 'CONFIRMED',
                vehicleType
            });
            const capacity = lot.capacity ? lot.capacity[vehicleType] : 0;

            let basePrice = 50;
            if (lot.price && lot.price[vehicleType]) {
                basePrice = lot.price[vehicleType];
            }

            // Calculate Distance (Haversine Formula)
            let distanceKm = 0.5; // Default fallback
            if (lat && lng && lot.location && lot.location.coordinates) {
                const toRad = (value) => (value * Math.PI) / 180;
                const R = 6371; // Radius of Earth in km
                const dLat = toRad(lot.location.coordinates[1] - lat);
                const dLon = toRad(lot.location.coordinates[0] - lng);
                const a =
                    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(toRad(lat)) * Math.cos(toRad(lot.location.coordinates[1])) *
                    Math.sin(dLon / 2) * Math.sin(dLon / 2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                distanceKm = R * c;
            }

            const estimatedPrice = calculateDynamicPrice(
                basePrice,
                capacity,
                activeBookingsCount,
                distanceKm,
                5 // traffic
            );

            lotObj.estimatedPrice = estimatedPrice;
            lotObj.occupancy = capacity > 0 ? Math.round((activeBookingsCount / capacity) * 100) : 0;

            // New Fields for Phase 10
            lotObj.traffic_index = 6; // Mock High Traffic for demo
            lotObj.brownie_multiplier = 1.5; // Mock Reward Incentive

            return lotObj;
        }));

        res.json(enrichedLots);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.cancelBooking = async (req, res) => {
    const { bookingId } = req.body;
    try {
        const booking = await Booking.findOne({ bookingId });
        if (!booking) return res.status(404).json({ error: 'Booking not found' });

        if (booking.status === 'CANCELLED') {
            return res.status(400).json({ error: 'Booking already cancelled' });
        }

        // Refund Logic
        const now = new Date();
        const startTime = new Date(booking.startTime);
        const diffHours = (startTime - now) / (1000 * 60 * 60);

        let refundPercentage = 0;
        if (diffHours > 1) {
            refundPercentage = 100;
        } else if (diffHours > 0) { // Less than 1 hour but before start
            refundPercentage = 85;
        } else {
            // After start time? Maybe 0 or minimal
            refundPercentage = 0;
        }

        const refundAmount = (booking.totalAmount * refundPercentage) / 100;

        booking.status = 'CANCELLED';
        // In a real app, trigger Razorpay refund here using booking.paymentId
        // await razorpay.payments.refund(booking.paymentId, { amount: refundAmount * 100 });

        await booking.save();

        res.json({
            message: 'Booking cancelled',
            refundPercentage,
            refundAmount,
            originalAmount: booking.totalAmount
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.extendBooking = async (req, res) => {
    const { bookingId, minutes } = req.body; // minutes = 15, 30, 60, 120
    try {
        const booking = await Booking.findOne({ bookingId });
        if (!booking) return res.status(404).json({ error: 'Booking not found' });

        if (booking.status !== 'CONFIRMED' && booking.status !== 'PARKED') {
            return res.status(400).json({ error: 'Can only extend active bookings' });
        }

        // Calculate Cost for Extension
        // Simple logic: ₹1 per minute for extension
        const extensionCost = minutes * 1;

        booking.totalAmount += extensionCost;
        booking.lateArrivalsUsed = (booking.lateArrivalsUsed || 0) + 1; // Reusing this field as "extensions count"

        await booking.save();

        res.json({
            message: `Booking extended by ${minutes} minutes`,
            additionalCost: extensionCost,
            newTotal: booking.totalAmount
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
