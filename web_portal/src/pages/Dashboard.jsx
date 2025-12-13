import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import {
    Wallet, Car, Activity, MapPin,
    TrendingUp, Bell, Search, Menu, Edit, Trash2
} from 'lucide-react';
import Layout from '../components/Layout';

const Dashboard = () => {
    const [stats, setStats] = useState({
        todayRevenue: 0,
        weekRevenue: 0,
        monthRevenue: 0,
        totalBookings: 0,
        occupancyRate: 0,
        aiAccuracy: 85 // Mocked for now
    });
    const [properties, setProperties] = useState([]);
    const [liveVehicles, setLiveVehicles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const ownerId = localStorage.getItem('ownerId') || 'owner_123';
                const [statsRes, propsRes, liveRes] = await Promise.all([
                    axios.get(`http://localhost:3000/api/landowner/stats?ownerId=${ownerId}`),
                    axios.get(`http://localhost:3000/api/landowner/properties?ownerId=${ownerId}`),
                    axios.get(`http://localhost:3000/api/landowner/live-view?ownerId=${ownerId}`)
                ]);

                setStats({ ...statsRes.data, aiAccuracy: 92 }); // Mock AI accuracy
                setProperties(propsRes.data);
                setLiveVehicles(liveRes.data);
            } catch (error) {
                console.error('Failed to fetch data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Mock Data for Charts (Updated colors for Light Theme)
    const revenueData = [
        { name: 'Mon', revenue: 4000 },
        { name: 'Tue', revenue: 3000 },
        { name: 'Wed', revenue: 2000 },
        { name: 'Thu', revenue: 2780 },
        { name: 'Fri', revenue: 1890 },
        { name: 'Sat', revenue: 2390 },
        { name: 'Sun', revenue: 3490 },
    ];

    const occupancyData = [
        { name: 'Occupied', value: liveVehicles.length },
        { name: 'Available', value: 50 - liveVehicles.length }, // Assuming 50 total slots for demo
    ];

    const COLORS = ['#EF4444', '#10B981'];

    return (
        <Layout>

            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30 px-8 py-4 flex justify-between items-center shadow-sm">
                <div className="flex items-center gap-4">
                    <Menu className="md:hidden text-gray-500" />
                    <h1 className="text-xl font-bold text-text-dark hidden md:block">Overview</h1>
                </div>
                <div className="flex items-center gap-6">
                    <div className="relative hidden md:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="bg-gray-50 border border-gray-200 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-64 text-text-dark placeholder-gray-400 transition-all"
                        />
                    </div>
                    <button className="relative p-2 text-gray-500 hover:text-primary transition-colors">
                        <Bell size={20} />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                    </button>
                    <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
                        <div className="text-right hidden md:block">
                            <p className="text-sm font-bold text-text-dark">Admin User</p>
                            <p className="text-xs text-gray-500">Super Admin</p>
                        </div>
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-primary border border-gray-200">
                            A
                        </div>
                    </div>
                </div>
            </header>

            <div className="p-8 space-y-8 max-w-7xl mx-auto">
                {/* Top Widgets */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Widget
                        title="Total Revenue"
                        value={`₹${stats.todayRevenue}`}
                        change="+12.5%"
                        icon={<Wallet className="text-emerald-500" />}
                        color="emerald"
                    />
                    <Widget
                        title="Occupancy"
                        value={`${Math.round((liveVehicles.length / 50) * 100)}%`}
                        change="+5.2%"
                        icon={<Car className="text-primary" />}
                        color="blue"
                    />
                    <Widget
                        title="AI Accuracy"
                        value={`${stats.aiAccuracy}%`}
                        change="+2.1%"
                        icon={<Activity className="text-purple-500" />}
                        color="purple"
                    />
                    <Widget
                        title="Total Bookings"
                        value={stats.totalBookings}
                        change="+8.4%"
                        icon={<TrendingUp className="text-orange-500" />}
                        color="orange"
                    />
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Revenue Chart */}
                    <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-text-dark">Revenue Trends</h3>
                            <select className="bg-gray-50 border border-gray-200 rounded-lg text-sm px-3 py-1 text-gray-600 outline-none">
                                <option>This Week</option>
                                <option>This Month</option>
                            </select>
                        </div>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={revenueData}>
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3182CE" stopOpacity={0.1} />
                                            <stop offset="95%" stopColor="#3182CE" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                    <XAxis dataKey="name" stroke="#A0AEC0" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#A0AEC0" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#fff', borderColor: '#E2E8F0', color: '#1A202C', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                        itemStyle={{ color: '#3182CE' }}
                                    />
                                    <Area type="monotone" dataKey="revenue" stroke="#3182CE" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Occupancy Doughnut */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold mb-6 text-text-dark">Current Occupancy</h3>
                        <div className="h-64 relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={occupancyData}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {occupancyData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E2E8F0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-8">
                                <div className="text-center">
                                    <p className="text-3xl font-bold text-text-dark">{liveVehicles.length}</p>
                                    <p className="text-xs text-gray-500 uppercase tracking-wide">Vehicles</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                {/* Properties Table */}
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-text-dark">Managed Properties</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Property Name</th>
                                    <th className="px-6 py-4 font-semibold">Location</th>
                                    <th className="px-6 py-4 font-semibold">Capacity</th>
                                    <th className="px-6 py-4 font-semibold">Revenue (Today)</th>
                                    <th className="px-6 py-4 font-semibold">Status</th>
                                    <th className="px-6 py-4 font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {properties.map((prop) => (
                                    <tr key={prop._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-text-dark">{prop.name}</td>
                                        <td className="px-6 py-4 text-gray-500">{prop.city}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100">Car: {prop.capacity?.car}</span>
                                                <span className="text-xs bg-orange-50 text-orange-600 px-2 py-1 rounded border border-orange-100">Bike: {prop.capacity?.bike}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-emerald-600 font-bold">₹{Math.floor(Math.random() * 5000)}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${prop.isVerified
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {prop.isVerified ? 'Active' : 'Pending'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 flex gap-2">
                                            <button
                                                onClick={() => window.location.href = `/edit-property/${prop._id}`}
                                                className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                                                title="Edit Property"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                onClick={async () => {
                                                    if (window.confirm('Are you sure you want to delete this property?')) {
                                                        try {
                                                            await axios.delete(`http://localhost:3000/api/landowner/properties/${prop._id}`);
                                                            setProperties(properties.filter(p => p._id !== prop._id));
                                                        } catch (err) {
                                                            alert('Failed to delete property');
                                                        }
                                                    }
                                                }}
                                                className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                                                title="Delete Property"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

        </Layout >
    );
};

const Widget = ({ title, value, change, icon, color }) => (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl bg-${color}-50`}>
                {icon}
            </div>
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                {change}
            </span>
        </div>
        <h4 className="text-gray-500 text-sm mb-1">{title}</h4>
        <p className="text-2xl font-bold text-text-dark">{value}</p>
    </div>
);

export default Dashboard;
