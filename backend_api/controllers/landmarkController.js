const Landmark = require('../models/Landmark');

exports.getLandmarks = async (req, res) => {
    const { city, query } = req.query;
    try {
        let filter = {};
        if (city) {
            filter.city = { $regex: city, $options: 'i' };
        }
        if (query) {
            filter.name = { $regex: query, $options: 'i' };
        }

        const landmarks = await Landmark.find(filter).limit(20);
        res.json(landmarks);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createLandmark = async (req, res) => {
    try {
        const landmark = new Landmark(req.body);
        await landmark.save();
        res.status(201).json(landmark);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};
