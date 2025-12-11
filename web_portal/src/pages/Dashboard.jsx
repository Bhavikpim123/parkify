import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { Link } from 'react-router-dom';
import {
    LayoutDashboard, Plus, Wallet, Car, Activity, MapPin,
    TrendingUp, Users, Settings, Bell, Search, Menu
} from 'lucide-react';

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

    // Mock Data for Charts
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
        <div className="min-h-screen bg-[#0A0E21] text-white flex font-sans overflow-hidden relative">
            {/* Background Glow */}
            <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>

            {/* Sidebar */}
            <aside className="w-64 bg-white/5 backdrop-blur-xl border-r border-white/10 hidden md:flex flex-col z-20">
                <div className="p-6 flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20">
                        <LayoutDashboard size={20} className="text-white" />
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                        Parkify Admin
                    </span>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-2">
                    <NavItem to="/dashboard" icon={<LayoutDashboard size={20} />} label="Dashboard" active />
                    <NavItem to="/add-property" icon={<Plus size={20} />} label="Add Property" />
                    <NavItem to="/analytics" icon={<Activity size={20} />} label="Analytics" />
                    <NavItem to="/customers" icon={<Users size={20} />} label="Customers" />
                </nav>

                <div className="p-4 border-t border-white/10">
                    <NavItem to="/settings" icon={<Settings size={20} />} label="Settings" />
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto relative z-10">
                {/* Header */}
                <header className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-30 px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Menu className="md:hidden text-gray-400" />
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="bg-black/20 border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-cyan-500 w-64 text-white placeholder-gray-500 transition-all"
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
                            <Bell size={20} />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.6)]"></span>
                        </button>
                        <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center font-bold text-sm shadow-lg shadow-cyan-500/20">
                            A
                        </div>
                    </div>
                </header>

                <div className="p-8 space-y-8">
                    {/* Top Widgets */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <Widget
                            title="Real-time Revenue"
                            value={`₹${stats.todayRevenue}`}
                            change="+12.5%"
                            icon={<Wallet className="text-emerald-400" />}
                            color="emerald"
                        />
                        <Widget
                            title="Occupancy Rate"
                            value={`${Math.round((liveVehicles.length / 50) * 100)}%`}
                            change="+5.2%"
                            icon={<Car className="text-cyan-400" />}
                            color="cyan"
                        />
                        <Widget
                            title="AI Prediction Accuracy"
                            value={`${stats.aiAccuracy}%`}
                            change="+2.1%"
                            icon={<Activity className="text-purple-400" />}
                            color="purple"
                        />
                        <Widget
                            title="Total Bookings"
                            value={stats.totalBookings}
                            change="+8.4%"
                            icon={<TrendingUp className="text-orange-400" />}
                            color="orange"
                        />
                    </div>

                    {/* Charts Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Revenue Chart */}
                        <div className="lg:col-span-2 bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-xl">
                            <h3 className="text-lg font-bold mb-6 text-gray-200">Revenue Trends</h3>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={revenueData}>
                                        <defs>
                                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                        <XAxis dataKey="name" stroke="#94a3b8" />
                                        <YAxis stroke="#94a3b8" />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#0A0E21', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: '12px' }}
                                            itemStyle={{ color: '#22d3ee' }}
                                        />
                                        <Area type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Occupancy Doughnut */}
                        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-xl">
                            <h3 className="text-lg font-bold mb-6 text-gray-200">Current Occupancy</h3>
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
                                        <Tooltip contentStyle={{ backgroundColor: '#0A0E21', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="text-center">
                                        <p className="text-3xl font-bold text-white">{liveVehicles.length}</p>
                                        <p className="text-xs text-gray-400">Vehicles</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Live Heatmap */}
                    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold flex items-center gap-2 text-gray-200">
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                                </span>
                                Live Parking Heatmap
                            </h3>
                            <div className="flex gap-4 text-sm">
                                <div className="flex items-center gap-2 text-gray-400">
                                    <div className="w-3 h-3 bg-emerald-500 rounded-sm shadow-[0_0_5px_rgba(16,185,129,0.5)]"></div> Available
                                </div>
                                <div className="flex items-center gap-2 text-gray-400">
                                    <div className="w-3 h-3 bg-red-500 rounded-sm shadow-[0_0_5px_rgba(239,68,68,0.5)]"></div> Occupied
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-10 gap-3">
                            {Array.from({ length: 50 }).map((_, index) => {
                                const isOccupied = index < liveVehicles.length; // Mock mapping logic
                                return (
                                    <div
                                        key={index}
                                        className={`
                                            h-12 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-500
                                            ${isOccupied
                                                ? 'bg-red-500/20 border border-red-500/50 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                                                : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 hover:shadow-[0_0_10px_rgba(16,185,129,0.2)]'}
                                        `}
                                    >
                                        A-{index + 1}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Properties Table */}
                    <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
                        <div className="p-6 border-b border-white/10">
                            <h3 className="text-lg font-bold text-gray-200">Managed Properties</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-black/20 text-gray-400 text-xs uppercase">
                                    <tr>
                                        <th className="px-6 py-4">Property Name</th>
                                        <th className="px-6 py-4">Location</th>
                                        <th className="px-6 py-4">Capacity</th>
                                        <th className="px-6 py-4">Revenue (Today)</th>
                                        <th className="px-6 py-4">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {properties.map((prop) => (
                                        <tr key={prop._id} className="hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4 font-medium text-white">{prop.name}</td>
                                            <td className="px-6 py-4 text-gray-400">{prop.city}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs bg-white/10 px-2 py-1 rounded text-gray-300">Car: {prop.capacity?.car}</span>
                                                    <span className="text-xs bg-white/10 px-2 py-1 rounded text-gray-300">Bike: {prop.capacity?.bike}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-emerald-400 font-medium">₹{Math.floor(Math.random() * 5000)}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${prop.isVerified ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'}`}>
                                                    {prop.isVerified ? 'Active' : 'Pending'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

const NavItem = ({ to, icon, label, active }) => (
    <Link
        to={to}
        className={`
            flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
            ${active
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                : 'text-gray-400 hover:bg-white/5 hover:text-white'}
        `}
    >
        {icon}
        <span className="font-medium">{label}</span>
    </Link>
);

const Widget = ({ title, value, change, icon, color }) => (
    <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 hover:border-white/20 transition-all hover:transform hover:scale-[1.02] shadow-lg">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl bg-${color}-500/10 border border-${color}-500/20`}>
                {icon}
            </div>
            <span className="text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full border border-emerald-400/20">
                {change}
            </span>
        </div>
        <h4 className="text-gray-400 text-sm mb-1">{title}</h4>
        <p className="text-2xl font-bold text-white">{value}</p>
    </div>
);

export default Dashboard;
