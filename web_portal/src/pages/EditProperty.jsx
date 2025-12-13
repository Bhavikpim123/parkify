import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Building, Save } from 'lucide-react';
import Layout from '../components/Layout';

const EditProperty = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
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
        priceCar: '',
        priceBike: '',
        ownerId: ''
    });

    useEffect(() => {
        const fetchProperty = async () => {
            try {
                const res = await axios.get(`http://localhost:3000/api/landowner/properties/${id}`);
                const prop = res.data;

                // Populate form including landmarks array decomposition
                setFormData({
                    name: prop.name || '',
                    city: prop.city || '',
                    address: prop.address || '',
                    plot_area: prop.plot_area || '',
                    landmark_1: prop.landmarks?.[0] || '',
                    landmark_2: prop.landmarks?.[1] || '',
                    landmark_3: prop.landmarks?.[2] || '',
                    capacityCar: prop.capacity?.car || 0,
                    capacityBike: prop.capacity?.bike || 0,
                    priceCar: prop.price?.car || 0,
                    priceBike: prop.price?.bike || 0,
                    ownerId: prop.ownerId // Keep original owner
                });
            } catch (error) {
                console.error('Failed to fetch property details', error);
                alert('Could not load property details.');
                navigate('/dashboard');
            } finally {
                setLoading(false);
            }
        };
        fetchProperty();
    }, [id, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                name: formData.name,
                city: formData.city,
                address: formData.address,
                plot_area: formData.plot_area,
                landmarks: [formData.landmark_1, formData.landmark_2, formData.landmark_3].filter(Boolean),
                capacity: {
                    car: Number(formData.capacityCar),
                    bike: Number(formData.capacityBike)
                },
                price: {
                    car: Number(formData.priceCar),
                    bike: Number(formData.priceBike)
                }
            };

            await axios.put(`http://localhost:3000/api/landowner/properties/${id}`, payload);
            alert('Property Updated Successfully!');
            navigate('/dashboard');
        } catch (error) {
            console.error(error);
            alert('Failed to update property');
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-screen">Loading...</div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="min-h-screen bg-page p-8 font-sans">
                <div className="max-w-3xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                        <div className="flex items-center gap-3 mb-8 pb-6 border-b border-gray-100">
                            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                                <Building size={24} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-text-dark">Edit Property</h2>
                                <p className="text-gray-500 text-sm">Update details for {formData.name}</p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">Property Name <span className="text-red-500">*</span></label>
                                    <input
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">City <span className="text-red-500">*</span></label>
                                    <input
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Landmark Fields */}
                            <div className="grid grid-cols-1 gap-4">
                                <label className="block text-text-dark text-sm font-semibold">Nearby Landmarks <span className="text-red-500">*</span></label>
                                <div className="grid grid-cols-3 gap-4">
                                    <input
                                        name="landmark_1"
                                        value={formData.landmark_1}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
                                        placeholder="Landmark 1"
                                    />
                                    <input
                                        name="landmark_2"
                                        value={formData.landmark_2}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
                                        placeholder="Landmark 2"
                                    />
                                    <input
                                        name="landmark_3"
                                        value={formData.landmark_3}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
                                        placeholder="Landmark 3"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-text-dark text-sm font-semibold mb-2">Address <span className="text-red-500">*</span></label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
                                    rows="3"
                                    required
                                ></textarea>
                            </div>
                            <div>
                                <label className="block text-text-dark text-sm font-semibold mb-2">Plot Area (sq ft) <span className="text-red-500">*</span></label>
                                <input
                                    name="plot_area"
                                    type="number"
                                    value={formData.plot_area}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">Car Capacity <span className="text-red-500">*</span></label>
                                    <input name="capacityCar" type="number" value={formData.capacityCar} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder-gray-400" required />
                                </div>
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">Bike Capacity <span className="text-red-500">*</span></label>
                                    <input name="capacityBike" type="number" value={formData.capacityBike} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder-gray-400" required />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">Car Base Price (₹) <span className="text-red-500">*</span></label>
                                    <input name="priceCar" type="number" value={formData.priceCar} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder-gray-400" required />
                                </div>
                                <div>
                                    <label className="block text-text-dark text-sm font-semibold mb-2">Bike Base Price (₹) <span className="text-red-500">*</span></label>
                                    <input name="priceBike" type="number" value={formData.priceBike} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-text-dark focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder-gray-400" required />
                                </div>
                            </div>

                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-500/20 flex justify-center items-center gap-2">
                                <Save size={20} /> Update Property
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default EditProperty;
