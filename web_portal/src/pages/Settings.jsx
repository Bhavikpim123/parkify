import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Lock, Bell, Shield, Save } from 'lucide-react';

const Settings = () => {
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: ''
    });
    const [passwords, setPasswords] = useState({
        current: '',
        new: '',
        confirm: ''
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token'); // Assuming token is stored
                if (!token) return; // Handle redirect if needed

                const res = await axios.get('http://localhost:3000/api/auth/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setProfile({
                    name: res.data.name,
                    email: res.data.email,
                    phone: res.data.phone || ''
                });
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
            alert('Profile updated successfully!');
        } catch (error) {
            alert('Failed to update profile');
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) {
            alert('New passwords do not match');
            return;
        }
        try {
            const token = localStorage.getItem('token');
            await axios.put('http://localhost:3000/api/auth/change-password', {
                currentPassword: passwords.current,
                newPassword: passwords.new
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Password updated successfully!');
            setPasswords({ current: '', new: '', confirm: '' });
        } catch (error) {
            alert('Failed to update password: ' + (error.response?.data?.error || error.message));
        }
    };

    return (
        <div className="p-8 space-y-8 min-h-screen bg-[#0A0E21] text-white">
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                Account Settings
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-1 space-y-4">
                    <SettingsNav icon={<User size={20} />} title="Profile Information" active />
                    <SettingsNav icon={<Lock size={20} />} title="Security & Password" />
                    <SettingsNav icon={<Bell size={20} />} title="Notifications" />
                    <SettingsNav icon={<Shield size={20} />} title="Privacy & Data" />
                </div>

                {/* Main Settings Form */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Profile Section */}
                    <div className="bg-white/5 backdrop-blur-md p-8 rounded-2xl border border-white/10 shadow-xl">
                        <h3 className="text-xl font-bold mb-6 text-gray-200 border-b border-white/10 pb-4">Profile Details</h3>

                        <div className="flex items-center gap-6 mb-8">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-3xl font-bold shadow-lg shadow-cyan-500/20">
                                {profile.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-white/10">
                                    Change Avatar
                                </button>
                                <p className="text-xs text-gray-500 mt-2">Recommended size: 500x500px</p>
                            </div>
                        </div>

                        <form onSubmit={handleProfileUpdate} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputGroup
                                    label="Full Name"
                                    value={profile.name}
                                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                />
                                <InputGroup
                                    label="Phone Number"
                                    value={profile.phone}
                                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                />
                            </div>
                            <InputGroup
                                label="Email Address"
                                value={profile.email}
                                type="email"
                                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                            />

                            <div className="pt-4">
                                <button type="submit" className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg shadow-emerald-500/20">
                                    <Save size={20} />
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Password Section */}
                    <div className="bg-white/5 backdrop-blur-md p-8 rounded-2xl border border-white/10 shadow-xl">
                        <h3 className="text-xl font-bold mb-6 text-gray-200 border-b border-white/10 pb-4">Change Password</h3>
                        <form onSubmit={handlePasswordChange} className="space-y-6">
                            <InputGroup
                                label="Current Password"
                                type="password"
                                placeholder="••••••••"
                                value={passwords.current}
                                onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                            />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputGroup
                                    label="New Password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={passwords.new}
                                    onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                                />
                                <InputGroup
                                    label="Confirm New Password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={passwords.confirm}
                                    onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                                />
                            </div>
                            <div className="pt-4">
                                <button type="submit" className="bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-8 rounded-xl transition-colors border border-white/10">
                                    Update Password
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SettingsNav = ({ icon, title, active }) => (
    <button className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all text-left ${active ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 text-cyan-400' : 'hover:bg-white/5 text-gray-400 hover:text-white border border-transparent'}`}>
        {icon}
        <span className="font-medium">{title}</span>
    </button>
);

const InputGroup = ({ label, type = "text", value, onChange, placeholder }) => (
    <div className="space-y-2">
        <label className="text-sm font-medium text-gray-400">{label}</label>
        <input
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none transition-all placeholder-gray-600"
        />
    </div>
);

export default Settings;
