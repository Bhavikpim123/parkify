import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Search, Filter, MoreVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const ownerId = localStorage.getItem('ownerId') || 'owner_123';
                const res = await axios.get(`http://localhost:3000/api/landowner/customers?ownerId=${ownerId}`);
                setCustomers(res.data);
            } catch (error) {
                console.error('Failed to fetch customers', error);
            } finally {
                setLoading(false);
            }
        };
        fetchCustomers();
    }, []);

    return (
        <Layout>
            <div className="p-8 space-y-8 min-h-screen bg-page font-sans">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-bold text-text-dark">Customer Management</h2>
                        <p className="text-gray-500">View and manage your customer base</p>
                    </div>
                    <button className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all transform hover:scale-[1.02]">
                        Export Data
                    </button>
                </div>

                {/* Search and Filter Bar */}
                <div className="flex gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search customers by name or email..."
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-text-dark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder-gray-400"
                        />
                    </div>
                    <button className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl flex items-center gap-2 hover:bg-gray-100 transition-colors text-text-dark font-medium">
                        <Filter size={20} className="text-gray-500" />
                        <span>Filter</span>
                    </button>
                </div>

                {/* Customers Table */}
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Customer Name</th>
                                    <th className="px-6 py-4 font-semibold">Contact</th>
                                    <th className="px-6 py-4 font-semibold">Total Bookings</th>
                                    <th className="px-6 py-4 font-semibold">Total Spent</th>
                                    <th className="px-6 py-4 font-semibold">Loyalty Status</th>
                                    <th className="px-6 py-4 font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {customers.map((customer) => (
                                    <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary border border-primary/20">
                                                    {customer.name.charAt(0)}
                                                </div>
                                                <span className="font-medium text-text-dark">{customer.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">{customer.email}</td>
                                        <td className="px-6 py-4 text-text-dark font-medium">{customer.bookings}</td>
                                        <td className="px-6 py-4 text-emerald-600 font-bold">{customer.spent}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(customer.status)}`}>
                                                {customer.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-text-dark">
                                                <MoreVertical size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

const getStatusColor = (status) => {
    switch (status) {
        case 'Platinum': return 'bg-purple-100 text-purple-700 border-purple-200';
        case 'Gold': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        case 'Silver': return 'bg-gray-100 text-gray-700 border-gray-200';
        default: return 'bg-orange-100 text-orange-700 border-orange-200';
    }
};

export default Customers;
