const Vehicle = require('../models/Vehicle');

// Get all vehicles for a user
exports.getUserVehicles = async (req, res) => {
    try {
        const vehicles = await Vehicle.find({ user: req.user._id });
        res.json(vehicles);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching vehicles' });
    }
};

// Add a new vehicle
exports.addVehicle = async (req, res) => {
    try {
        const { vehicleNumber, type, modelName } = req.body;

        // Check vehicle limit (Max 5)
        const count = await Vehicle.countDocuments({ user: req.user._id });
        if (count >= 5) {
            return res.status(400).json({ message: 'Maximum 5 vehicles allowed per profile.' });
        }

        // Check if vehicle number already exists (global check)
        const existingVehicle = await Vehicle.findOne({ vehicleNumber: vehicleNumber.toUpperCase() });
        if (existingVehicle) {
            // Allow if it's the same user (re-adding?) No, unique means global unique in this context usually, 
            // but for parking, you can't have two cars with same plate.
            return res.status(400).json({ message: 'Vehicle number already registered' });
        }

        const vehicle = await Vehicle.create({
            user: req.user._id,
            vehicleNumber,
            type,
            modelName
        });

        res.status(201).json(vehicle);
    } catch (err) {
        console.error(err);
        if (err.code === 11000) {
            return res.status(400).json({ message: 'Vehicle already exists' });
        }
        res.status(500).json({ message: 'Server error adding vehicle' });
    }
};

// Update a vehicle
exports.updateVehicle = async (req, res) => {
    try {
        const { vehicleNumber, modelName } = req.body;
        const vehicle = await Vehicle.findOne({ _id: req.params.id, user: req.user._id });

        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found' });
        }

        if (vehicleNumber) vehicle.vehicleNumber = vehicleNumber;
        if (modelName) vehicle.modelName = modelName;

        await vehicle.save();
        res.json({ message: 'Vehicle updated', vehicle });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error updating vehicle' });
    }
};

// Delete a vehicle
exports.deleteVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.findOne({ _id: req.params.id, user: req.user._id });

        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found' });
        }

        // Optional: Check if user has at least 1 remaining?
        // Requirement says "User must register at least one vehicle upon initial login".
        // It doesn't explicitly say they can NEVER have 0 later, but good to keep in mind.
        // For now, allow delete.

        await vehicle.deleteOne();
        res.json({ message: 'Vehicle removed' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error deleting vehicle' });
    }
};
