import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { Activity, TrendingUp, Users, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';

const Analytics = () => {
    const [hourlyTraffic, setHourlyTraffic] = useState([]);
    const [revenueSource, setRevenueSource] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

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

    const COLORS = ['#3182CE', '#805AD5'];

    return (
        <Layout>
            <div className="p-8 space-y-8 min-h-screen bg-page font-sans">
                <div className="flex items-center gap-4 mb-4">
                    <div>
                        <h2 className="text-3xl font-bold text-text-dark">Detailed Analytics</h2>
                        <p className="text-gray-500">Deep dive into your parking performance</p>
                    </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <MetricCard title="Avg. Parking Time" value="2h 15m" icon={<Clock className="text-primary" />} color="blue" />
                    <MetricCard title="Peak Hour" value="18:00 - 19:00" icon={<TrendingUp className="text-purple-500" />} color="purple" />
                    <MetricCard title="Repeat Customers" value="42%" icon={<Users className="text-emerald-500" />} color="emerald" />
                    <MetricCard title="Utilization Rate" value="78%" icon={<Activity className="text-orange-500" />} color="orange" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Hourly Traffic Chart */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <h3 className="text-xl font-bold mb-6 text-text-dark">Hourly Traffic Volume</h3>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={hourlyTraffic}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                    <XAxis dataKey="time" stroke="#A0AEC0" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#A0AEC0" fontSize={12} tickLine={false} axisLine={false} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#fff', borderColor: '#E2E8F0', color: '#1A202C', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                        itemStyle={{ color: '#3182CE' }}
                                    />
                                    <Legend />
                                    <Bar dataKey="cars" fill="#3182CE" radius={[4, 4, 0, 0]} name="Cars" />
                                    <Bar dataKey="bikes" fill="#805AD5" radius={[4, 4, 0, 0]} name="Bikes" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Revenue Source Pie Chart */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <h3 className="text-xl font-bold mb-6 text-text-dark">Revenue Source Split</h3>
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
                                    <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E2E8F0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-8">
                                <div className="text-center">
                                    <p className="text-4xl font-bold text-text-dark">Total</p>
                                    <p className="text-sm text-gray-500">Revenue</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

const MetricCard = ({ title, value, icon, color }) => (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl bg-${color}-50`}>
                {icon}
            </div>
        </div>
        <h4 className="text-gray-500 text-sm mb-1">{title}</h4>
        <p className="text-2xl font-bold text-text-dark">{value}</p>
    </div>
);

export default Analytics;
