import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Plus, Wallet, Car } from 'lucide-react';

const Dashboard = () => {
    const [stats, setStats] = useState({
        todayRevenue: 0,
        weekRevenue: 0,
        monthRevenue: 0,
        totalBookings: 0
    });
    const [properties, setProperties] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const ownerId = localStorage.getItem('ownerId') || 'owner_123';
                const statsRes = await axios.get(`http://localhost:3000/api/landowner/stats?ownerId=${ownerId}`);
                setStats(statsRes.data);

                const propsRes = await axios.get(`http://localhost:3000/api/landowner/properties?ownerId=${ownerId}`);
                setProperties(propsRes.data);
            } catch (error) {
                console.error('Failed to fetch data', error);
            }
        };
        fetchData();
    }, []);

    const data = [
        { name: 'Today', revenue: stats.todayRevenue },
        { name: 'Week', revenue: stats.weekRevenue },
        { name: 'Month', revenue: stats.monthRevenue },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-lg hidden md:block">
                <div className="p-6">
                    <h1 className="text-2xl font-bold text-blue-600 flex items-center gap-2">
                        <LayoutDashboard /> Parkify
                    </h1>
                </div>
                <nav className="mt-6">
                    <Link to="/dashboard" className="flex items-center gap-3 px-6 py-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600">
                        <LayoutDashboard size={20} /> Dashboard
                    </Link>
                    <Link to="/add-property" className="flex items-center gap-3 px-6 py-3 text-gray-600 hover:bg-gray-50">
                        <Plus size={20} /> Add Property
                    </Link>
                </nav>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8 overflow-y-auto">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-800">Overview</h2>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600">Welcome, Partner</span>
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">P</div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <StatCard title="Today's Revenue" value={`₹${stats.todayRevenue}`} icon={<Wallet className="text-green-500" />} />
                    <StatCard title="Weekly Revenue" value={`₹${stats.weekRevenue}`} icon={<Wallet className="text-blue-500" />} />
                    <StatCard title="Monthly Revenue" value={`₹${stats.monthRevenue}`} icon={<Wallet className="text-purple-500" />} />
                    <StatCard title="Total Bookings" value={stats.totalBookings} icon={<Car className="text-orange-500" />} />
                </div>

                {/* Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm mb-8">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Revenue Trends</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Registered Properties */}
                <div className="bg-white p-6 rounded-xl shadow-sm mb-8">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Your Properties</h3>
                    {properties.length === 0 ? (
                        <p className="text-gray-500">No properties registered yet.</p>
                    ) : (
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b text-gray-500 text-sm">
                                    <th className="py-3">Name</th>
                                    <th>City</th>
                                    <th>Area (sq ft)</th>
                                    <th>Slots</th>
                                    <th>Base Price</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {properties.map((prop) => (
                                    <tr key={prop._id} className="border-b hover:bg-gray-50">
                                        <td className="py-3 font-medium">{prop.name}</td>
                                        <td>{prop.city}</td>
                                        <td>{prop.plot_area || '-'}</td>
                                        <td>{prop.total_slots}</td>
                                        <td>₹{prop.base_price}/hr</td>
                                        <td>
                                            <span className={`px-2 py-1 rounded-full text-xs ${prop.isVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                {prop.isVerified ? 'Verified' : 'Pending'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm flex items-center justify-between">
        <div>
            <p className="text-gray-500 text-sm">{title}</p>
            <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">{icon}</div>
    </div>
);

export default Dashboard;
