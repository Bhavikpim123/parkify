import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Search, Filter, MoreVertical, Star } from 'lucide-react';

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);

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
        <div className="p-8 space-y-8 min-h-screen bg-[#0A0E21] text-white">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                    Customer Management
                </h2>
                <button className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2 rounded-xl font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all">
                    Export Data
                </button>
            </div>

            {/* Search and Filter Bar */}
            <div className="flex gap-4 bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search customers by name or email..."
                        className="w-full bg-black/20 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none transition-all"
                    />
                </div>
                <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl flex items-center gap-2 hover:bg-white/10 transition-colors">
                    <Filter size={20} className="text-gray-400" />
                    <span className="text-gray-300">Filter</span>
                </button>
            </div>

            {/* Customers Table */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-black/20 text-gray-400 text-xs uppercase">
                            <tr>
                                <th className="px-6 py-4">Customer Name</th>
                                <th className="px-6 py-4">Contact</th>
                                <th className="px-6 py-4">Total Bookings</th>
                                <th className="px-6 py-4">Total Spent</th>
                                <th className="px-6 py-4">Loyalty Status</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {customers.map((customer) => (
                                <tr key={customer.id} className="hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white">
                                                {customer.name.charAt(0)}
                                            </div>
                                            <span className="font-medium text-white">{customer.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-400">{customer.email}</td>
                                    <td className="px-6 py-4 text-white font-medium">{customer.bookings}</td>
                                    <td className="px-6 py-4 text-emerald-400 font-medium">{customer.spent}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(customer.status)}`}>
                                            {customer.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white">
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
    );
};

const getStatusColor = (status) => {
    switch (status) {
        case 'Platinum': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
        case 'Gold': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
        case 'Silver': return 'bg-gray-400/10 text-gray-300 border-gray-400/20';
        default: return 'bg-orange-700/10 text-orange-600 border-orange-700/20';
    }
};

export default Customers;
