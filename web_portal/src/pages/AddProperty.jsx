import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { MapPin, Building } from 'lucide-react';
import Layout from '../components/Layout';

const AddProperty = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        city: '',
        address: '',
        plot_area: '',
        landmark_1: '',
        landmark_2: '',
        landmark_3: '',
        capacityCar: '',
        capacityBike: '',
        priceCar: '', // Base Price
        priceBike: '', // Base Price
        ownerId: localStorage.getItem('ownerId') || 'owner_123'
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                landmarks: [formData.landmark_1, formData.landmark_2, formData.landmark_3].filter(Boolean),
                capacity: {
                    car: formData.capacityCar || 0,
                    bike: formData.capacityBike || 0
                },
                price: {
                    car: formData.priceCar || 0,
                    bike: formData.priceBike || 0
                },
                location: { type: 'Point', coordinates: [73.8567, 18.5204] } // Mock Lat/Lng for Pune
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
        <Layout>
            <div className="min-h-screen bg-page p-8 font-sans">
                <div className="max-w-3xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                        <div className="flex items-center gap-3 mb-8 pb-6 border-b border-gray-100">
                            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                <Building size={24} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-text-dark">List Your Property</h2>
                                <p className="text-gray-500 text-sm">Fill in the details to register a new parking lot</p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">Property Name <span className="text-red-500">*</span></label>
                                    <input
                                        name="name"
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400"
                                        placeholder="e.g. City Center Mall Parking"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">City <span className="text-red-500">*</span></label>
                                    <input
                                        name="city"
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400"
                                        placeholder="e.g. Pune"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Landmark Fields */}
                            <div className="grid grid-cols-1 gap-4">
                                <label className="block text-text-dark text-sm font-semibold">Nearby Landmarks (For Search) <span className="text-red-500">*</span></label>
                                <div className="grid grid-cols-3 gap-4">
                                    <input
                                        name="landmark_1"
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400"
                                        placeholder="Landmark 1 (e.g. Hospital)"
                                        required
                                    />
                                    <input
                                        name="landmark_2"
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400"
                                        placeholder="Landmark 2 (e.g. Mall)"
                                        required
                                    />
                                    <input
                                        name="landmark_3"
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400"
                                        placeholder="Landmark 3 (e.g. Station)"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-text-dark text-sm font-semibold mb-2">Address <span className="text-red-500">*</span></label>
                                <textarea
                                    name="address"
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400"
                                    rows="3"
                                    placeholder="Full street address..."
                                    required
                                ></textarea>
                            </div>
                            <div>
                                <label className="block text-text-dark text-sm font-semibold mb-2">Plot Area (sq ft) <span className="text-red-500">*</span></label>
                                <input
                                    name="plot_area"
                                    type="number"
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400"
                                    placeholder="e.g. 1500"
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-2">We will automatically calculate slots if capacity is left blank.</p>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">Car Capacity <span className="text-red-500">*</span></label>
                                    <input name="capacityCar" type="number" onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400" required />
                                </div>
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">Bike Capacity <span className="text-red-500">*</span></label>
                                    <input name="capacityBike" type="number" onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400" required />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">Car Base Price (₹) <span className="text-red-500">*</span></label>
                                    <input name="priceCar" type="number" onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400" required />
                                </div>
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">Bike Base Price (₹) <span className="text-red-500">*</span></label>
                                    <input name="priceBike" type="number" onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400" required />
                                </div>
                            </div>

                            <div className="mb-6 p-4 bg-orange-50 rounded-lg border border-orange-100 flex items-start gap-3">
                                <span className="text-xl">📍</span>
                                <div>
                                    <p className="text-sm text-orange-800 font-semibold">Map Location Verification</p>
                                    <p className="text-xs text-orange-600/80 mt-1">Default location (Pune Center) will be used. Map selection is disabled in this version.</p>
                                </div>
                            </div>

                            <button type="submit" className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-primary/20 transform hover:scale-[1.01]">
                                Submit Property
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default AddProperty;
