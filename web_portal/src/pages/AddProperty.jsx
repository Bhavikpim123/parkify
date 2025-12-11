import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AddProperty = () => {
    const navigate = useNavigate();
    const [landmarks, setLandmarks] = useState([]);
    const [customLandmarks, setCustomLandmarks] = useState([]);
    const [currentTag, setCurrentTag] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        city: '',
        address: '',
        plot_area: '',
        landmarkId: '',
        capacityCar: '',
        capacityBike: '',
        priceCar: '',
        priceBike: '',
        ownerId: localStorage.getItem('ownerId') || 'owner_123'
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

        if (name === 'city' && value.length > 2) {
            fetchLandmarks(value);
        }
    };

    const handleTagKeyDown = (e) => {
        if (e.key === 'Enter' && currentTag.trim()) {
            e.preventDefault();
            if (!customLandmarks.includes(currentTag.trim())) {
                setCustomLandmarks([...customLandmarks, currentTag.trim()]);
            }
            setCurrentTag('');
        }
    };

    const removeTag = (tagToRemove) => {
        setCustomLandmarks(customLandmarks.filter(tag => tag !== tagToRemove));
    };

    const fetchLandmarks = async (city) => {
        try {
            const res = await axios.get(`http://localhost:3000/api/landmarks?city=${city}`);
            setLandmarks(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                landmarkId: formData.landmarkId || null, // Send null if empty string
                capacity: {
                    car: formData.capacityCar || 0,
                    bike: formData.capacityBike || 0
                },
                price: {
                    car: formData.priceCar || 0,
                    bike: formData.priceBike || 0
                },
                location: { type: 'Point', coordinates: [73.8567, 18.5204] }, // Mock Lat/Lng for Pune
                landmarks: customLandmarks
            };
            await axios.post('http://localhost:3000/api/parking/register', payload);
            alert('Property Registered Successfully!');
            navigate('/dashboard');
        } catch (error) {
            console.error(error);
            alert('Failed to register property');
        }
    };

    return (
        <div className="min-h-screen bg-[#0A0E21] p-8 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px]"></div>

            <div className="max-w-2xl mx-auto bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl p-8 relative z-10">
                <h2 className="text-3xl font-bold mb-8 text-white bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">List Your Property</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">Property Name</label>
                            <input name="name" onChange={handleChange} className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all" required />
                        </div>
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">City</label>
                            <input name="city" onChange={handleChange} className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all" required />
                        </div>
                    </div>

                    <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">Nearby Landmarks (Tags)</label>
                        <div className="flex flex-wrap gap-2 mb-3">
                            {customLandmarks.map((tag, index) => (
                                <span key={index} className="bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-semibold px-3 py-1 rounded-full flex items-center">
                                    {tag}
                                    <button type="button" onClick={() => removeTag(tag)} className="ml-2 text-cyan-400 hover:text-cyan-200">×</button>
                                </span>
                            ))}
                        </div>
                        <input
                            type="text"
                            value={currentTag}
                            onChange={(e) => setCurrentTag(e.target.value)}
                            onKeyDown={handleTagKeyDown}
                            placeholder="Type and press Enter to add landmarks..."
                            className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all placeholder-gray-500"
                        />
                    </div>

                    <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">Primary Landmark (For Search)</label>
                        <select name="landmarkId" onChange={handleChange} className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all">
                            <option value="" className="bg-gray-900">Select Landmark</option>
                            {landmarks.map(l => (
                                <option key={l._id} value={l._id} className="bg-gray-900">{l.name} ({l.type})</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">Address</label>
                        <textarea name="address" onChange={handleChange} className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all" rows="3" required></textarea>
                    </div>
                    <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">Plot Area (sq ft)</label>
                        <input name="plot_area" type="number" onChange={handleChange} className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all" placeholder="e.g. 1500" required />
                        <p className="text-xs text-gray-500 mt-2">We will automatically calculate slots if capacity is left blank.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">Car Capacity (Optional)</label>
                            <input name="capacityCar" type="number" onChange={handleChange} className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all" />
                        </div>
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">Bike Capacity (Optional)</label>
                            <input name="capacityBike" type="number" onChange={handleChange} className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">Car Price/Hr (Optional)</label>
                            <input name="priceCar" type="number" onChange={handleChange} className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all" />
                        </div>
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">Bike Price/Hr (Optional)</label>
                            <input name="priceBike" type="number" onChange={handleChange} className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all" />
                        </div>
                    </div>

                    <div className="mb-6 p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                        <p className="text-sm text-blue-300 font-semibold flex items-center gap-2">
                            <span>📍</span> Map Location
                        </p>
                        <p className="text-xs text-blue-400/80 mt-1">Clicking on map is disabled in this demo. Defaulting to Pune Center.</p>
                    </div>

                    <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-emerald-500/20 transform hover:scale-[1.02]">
                        Submit Property
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddProperty;
