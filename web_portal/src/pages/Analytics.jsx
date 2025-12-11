import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { Activity, TrendingUp, Users, Clock } from 'lucide-react';

const Analytics = () => {
    const [hourlyTraffic, setHourlyTraffic] = useState([]);
    const [revenueSource, setRevenueSource] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const ownerId = localStorage.getItem('ownerId') || 'owner_123';
                const res = await axios.get(`http://localhost:3000/api/landowner/analytics?ownerId=${ownerId}`);
                setHourlyTraffic(res.data.hourlyTraffic);
                setRevenueSource(res.data.revenueSource);
            } catch (error) {
                console.error('Failed to fetch analytics', error);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

    const COLORS = ['#06b6d4', '#8b5cf6'];

    return (
        <div className="p-8 space-y-8 min-h-screen bg-[#0A0E21] text-white">
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                Detailed Analytics
            </h2>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <MetricCard title="Avg. Parking Time" value="2h 15m" icon={<Clock className="text-cyan-400" />} />
                <MetricCard title="Peak Hour" value="18:00 - 19:00" icon={<TrendingUp className="text-purple-400" />} />
                <MetricCard title="Repeat Customers" value="42%" icon={<Users className="text-emerald-400" />} />
                <MetricCard title="Utilization Rate" value="78%" icon={<Activity className="text-orange-400" />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Hourly Traffic Chart */}
                <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-xl">
                    <h3 className="text-xl font-bold mb-6 text-gray-200">Hourly Traffic Volume</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={hourlyTraffic}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                <XAxis dataKey="time" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0A0E21', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Legend />
                                <Bar dataKey="cars" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Cars" />
                                <Bar dataKey="bikes" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Bikes" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Revenue Source Pie Chart */}
                <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-xl">
                    <h3 className="text-xl font-bold mb-6 text-gray-200">Revenue Source Split</h3>
                    <div className="h-80 relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={revenueSource}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={120}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {revenueSource.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#0A0E21', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="text-center">
                                <p className="text-4xl font-bold text-white">Total</p>
                                <p className="text-sm text-gray-400">Revenue</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const MetricCard = ({ title, value, icon }) => (
    <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 hover:border-white/20 transition-all hover:transform hover:scale-[1.02]">
        <div className="flex justify-between items-start mb-4">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                {icon}
            </div>
        </div>
        <h4 className="text-gray-400 text-sm mb-1">{title}</h4>
        <p className="text-2xl font-bold text-white">{value}</p>
    </div>
);

export default Analytics;
