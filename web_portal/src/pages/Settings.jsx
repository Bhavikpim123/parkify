import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    User, Save, Bell, Shield, Key, Mail, Phone, Camera,
    Smartphone, Moon, Globe
} from 'lucide-react';
import Layout from '../components/Layout';

const Settings = () => {
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        role: 'Super Admin',
        joinDate: 'Dec 2024'
    });
    const [loading, setLoading] = useState(true);
    const [successMessage, setSuccessMessage] = useState('');
    const [activeTab, setActiveTab] = useState('profile');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) return;

                const res = await axios.get('http://localhost:3000/api/auth/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setProfile(prev => ({
                    ...prev,
                    name: res.data.name,
                    email: res.data.email,
                    phone: res.data.phone || ''
                }));
            } catch (error) {
                console.error('Failed to fetch profile', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.put('http://localhost:3000/api/auth/profile', profile, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccessMessage('Profile updated successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            alert('Failed to update profile');
        }
    };

    return (
        <Layout>
            <div className="p-8 max-w-[1600px] mx-auto h-full flex flex-col font-sans">
                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-text-dark tracking-tight">Settings & Preferences</h2>
                    <p className="text-gray-500 mt-1">Manage your account and customize your workspace</p>
                </div>

                <div className="flex gap-8 flex-1 overflow-hidden">
                    {/* Settings Sidebar */}
                    <div className="w-64 shrink-0 space-y-2">
                        <TabButton
                            active={activeTab === 'profile'}
                            onClick={() => setActiveTab('profile')}
                            icon={<User size={18} />}
                            label="My Profile"
                        />
                        <TabButton
                            active={activeTab === 'notifications'}
                            onClick={() => setActiveTab('notifications')}
                            icon={<Bell size={18} />}
                            label="Notifications"
                        />
                        <TabButton
                            active={activeTab === 'security'}
                            onClick={() => setActiveTab('security')}
                            icon={<Shield size={18} />}
                            label="Security"
                        />
                        <TabButton
                            active={activeTab === 'appearance'}
                            onClick={() => setActiveTab('appearance')}
                            icon={<Smartphone size={18} />}
                            label="App Settings"
                        />
                    </div>

                    {/* Main Content Area */}
                    <div className="flex-1 overflow-y-auto pr-2 pb-20 scrollbar-hide">
                        {/* Profile Banner */}
                        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-6 relative group">
                            <div className="h-40 bg-gradient-to-r from-blue-600 via-primary to-blue-400 relative overflow-hidden">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/10"></div>
                            </div>

                            <div className="px-8 pb-8 relative">
                                <div className="flex justify-between items-end -mt-16 mb-6">
                                    <div className="flex items-end gap-6">
                                        <div className="relative">
                                            <div className="w-32 h-32 rounded-3xl bg-white p-1.5 shadow-xl rotate-3 transition-transform group-hover:rotate-0 duration-300">
                                                <div className="w-full h-full rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center text-5xl font-bold text-primary border border-gray-100">
                                                    {profile.name.charAt(0).toUpperCase()}
                                                </div>
                                            </div>
                                            <button className="absolute bottom-2 -right-2 bg-primary text-white p-2.5 rounded-xl shadow-lg hover:bg-primary-hover transition-colors">
                                                <Camera size={16} />
                                            </button>
                                        </div>
                                        <div className="mb-3">
                                            <h4 className="font-bold text-text-dark text-3xl tracking-tight">{profile.name}</h4>
                                            <div className="flex items-center gap-3 text-gray-500 text-sm mt-1">
                                                <span className="bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-full font-medium border border-blue-100 text-xs">
                                                    {profile.role}
                                                </span>
                                                <span>•</span>
                                                <span>Joined {profile.joinDate}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 mb-3">
                                        <button className="px-5 py-2.5 text-sm font-semibold text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-200 transition-colors">
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleProfileUpdate}
                                            className="px-5 py-2.5 text-sm font-bold text-white bg-primary hover:bg-primary-hover rounded-xl shadow-lg shadow-primary/20 flex items-center gap-2 transition-all active:scale-95"
                                        >
                                            <Save size={18} />
                                            Save Changes
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-8">
                                    {/* Personal Information */}
                                    <div className="space-y-6">
                                        <div>
                                            <h3 className="text-lg font-bold text-text-dark mb-4 flex items-center gap-2">
                                                <User size={20} className="text-primary" />
                                                Personal Information
                                            </h3>
                                            <div className="space-y-4">
                                                <InputGroup
                                                    label="Full Name"
                                                    value={profile.name}
                                                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                                    icon={<User size={18} />}
                                                />
                                                <InputGroup
                                                    label="Phone Number"
                                                    value={profile.phone}
                                                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                                    placeholder="+91 98765 43210"
                                                    icon={<Phone size={18} />}
                                                />
                                                <InputGroup
                                                    label="Email Address"
                                                    value={profile.email}
                                                    type="email"
                                                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                                    icon={<Mail size={18} />}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Security & Preferences */}
                                    <div className="space-y-8">
                                        <div>
                                            <h3 className="text-lg font-bold text-text-dark mb-4 flex items-center gap-2">
                                                <Shield size={20} className="text-emerald-500" />
                                                Security
                                            </h3>
                                            <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-500 shadow-sm">
                                                            <Key size={18} />
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-text-dark text-sm">Password</p>
                                                            <p className="text-xs text-gray-500">Last changed 3 months ago</p>
                                                        </div>
                                                    </div>
                                                    <button className="text-primary text-sm font-semibold hover:underline">Update</button>
                                                </div>
                                                <div className="border-t border-gray-200"></div>
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-500 shadow-sm">
                                                            <Shield size={18} />
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-text-dark text-sm">2-Factor Auth</p>
                                                            <p className="text-xs text-gray-500">Currently disabled</p>
                                                        </div>
                                                    </div>
                                                    <button className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 cursor-pointer">
                                                        <div className="absolute top-[2px] left-[2px] bg-white border-gray-300 border rounded-full h-5 w-5 transition-all"></div>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <h3 className="text-lg font-bold text-text-dark mb-4 flex items-center gap-2">
                                                <Globe size={20} className="text-purple-500" />
                                                Regional
                                            </h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden group hover:border-primary/50 transition-all cursor-pointer">
                                                    <p className="text-xs text-gray-500 mb-1">Language</p>
                                                    <p className="font-bold text-text-dark">English (US)</p>
                                                    <div className="absolute right-2 top-2 w-2 h-2 rounded-full bg-emerald-500"></div>
                                                </div>
                                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden group hover:border-primary/50 transition-all cursor-pointer">
                                                    <p className="text-xs text-gray-500 mb-1">Time Zone</p>
                                                    <p className="font-bold text-text-dark">IST (GMT+5:30)</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {successMessage && (
                                    <div className="mt-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center gap-2 text-emerald-700 font-medium animate-in fade-in slide-in-from-bottom-2">
                                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                                        {successMessage}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

const TabButton = ({ active, onClick, icon, label }) => (
    <button
        onClick={onClick}
        className={`
            w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm
            ${active
                ? 'bg-white text-primary shadow-sm border border-gray-100'
                : 'text-gray-500 hover:bg-gray-50 hover:text-text-dark'}
        `}
    >
        {icon}
        <span>{label}</span>
        {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"></div>}
    </button>
);

const InputGroup = ({ label, type = "text", value, onChange, placeholder, icon }) => (
    <div className="group">
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">{label}</label>
        <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors">
                {icon}
            </div>
            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="w-full bg-gray-50 hover:bg-white border border-gray-200 group-focus-within:border-primary rounded-xl pl-11 pr-4 py-3.5 text-text-dark focus:ring-4 focus:ring-primary/10 outline-none transition-all placeholder-gray-400 font-medium"
            />
        </div>
    </div>
);

export default Settings;
