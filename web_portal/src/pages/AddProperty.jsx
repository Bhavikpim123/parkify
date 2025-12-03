import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AddProperty = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        city: '',
        address: '',
        plot_area: '',
        ownerId: localStorage.getItem('ownerId') || 'owner_123'
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3000/api/parking/register', {
                ...formData,
                location: { type: 'Point', coordinates: [73.8567, 18.5204] } // Mock Lat/Lng for Pune
            });
            alert('Property Registered Successfully!');
            navigate('/dashboard');
        } catch (error) {
            console.error(error);
            alert('Failed to register property');
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">List Your Property</h2>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-2">Property Name</label>
                            <input name="name" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required />
                        </div>
                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-2">City</label>
                            <input name="city" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Address</label>
                        <textarea name="address" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" rows="3" required></textarea>
                    </div>
                    <div className="mb-6">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Plot Area (sq ft)</label>
                        <input name="plot_area" type="number" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" placeholder="e.g. 1500" required />
                        <p className="text-xs text-gray-500 mt-1">We will automatically calculate slots and price based on area and location.</p>
                    </div>

                    <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
                        <p className="text-sm text-blue-800 font-semibold">📍 Map Location</p>
                        <p className="text-xs text-blue-600">Clicking on map is disabled in this demo. Defaulting to Pune Center.</p>
                    </div>

                    <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-bold">
                        Submit Property
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddProperty;
