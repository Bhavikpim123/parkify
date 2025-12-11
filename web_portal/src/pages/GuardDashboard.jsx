import React, { useState } from 'react';
import axios from 'axios';
import { QrCode, LogIn, LogOut, AlertCircle, CheckCircle } from 'lucide-react';

const GuardDashboard = () => {
    const [bookingId, setBookingId] = useState('');
    const [scanResult, setScanResult] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleScan = async (type) => {
        setLoading(true);
        setError('');
        setScanResult(null);

        try {
            const endpoint = type === 'entry' ? '/api/scan/entry' : '/api/scan/exit';
            const res = await axios.post(`http://localhost:3000${endpoint}`, { bookingId });
            setScanResult(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Scan Failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 min-h-screen bg-[#0A0E21] text-white flex flex-col items-center justify-center">
            <h2 className="text-3xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                Guard Terminal
            </h2>

            <div className="w-full max-w-md bg-white/5 backdrop-blur-md p-8 rounded-2xl border border-white/10 shadow-xl">
                <div className="flex items-center justify-center mb-8">
                    <div className="p-4 bg-cyan-500/10 rounded-full border border-cyan-500/20">
                        <QrCode size={48} className="text-cyan-400" />
                    </div>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Booking ID / QR Code</label>
                        <input
                            type="text"
                            value={bookingId}
                            onChange={(e) => setBookingId(e.target.value)}
                            placeholder="Scan or Enter Booking ID"
                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none transition-all text-center text-lg tracking-wider"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => handleScan('entry')}
                            disabled={loading || !bookingId}
                            className="flex flex-col items-center justify-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 py-4 rounded-xl transition-all disabled:opacity-50"
                        >
                            <LogIn size={24} />
                            <span className="font-bold">Entry Scan</span>
                        </button>
                        <button
                            onClick={() => handleScan('exit')}
                            disabled={loading || !bookingId}
                            className="flex flex-col items-center justify-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 py-4 rounded-xl transition-all disabled:opacity-50"
                        >
                            <LogOut size={24} />
                            <span className="font-bold">Exit Scan</span>
                        </button>
                    </div>
                </div>

                {/* Results Display */}
                {scanResult && (
                    <div className="mt-8 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl animate-fade-in">
                        <div className="flex items-center gap-3 mb-2">
                            <CheckCircle className="text-emerald-400" size={20} />
                            <h3 className="font-bold text-emerald-400">{scanResult.message}</h3>
                        </div>
                        {scanResult.penalty > 0 && (
                            <p className="text-rose-400 text-sm mt-1">Penalty Deducted: ₹{scanResult.penalty}</p>
                        )}
                        {scanResult.brownieEarned > 0 && (
                            <p className="text-amber-400 text-sm mt-1">Brownies Earned: {scanResult.brownieEarned}</p>
                        )}
                        {scanResult.walletBalance !== undefined && (
                            <p className="text-gray-400 text-sm mt-2 pt-2 border-t border-white/10">
                                New Wallet Balance: ₹{scanResult.walletBalance}
                            </p>
                        )}
                    </div>
                )}

                {error && (
                    <div className="mt-8 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl animate-fade-in flex items-center gap-3">
                        <AlertCircle className="text-rose-400" size={20} />
                        <p className="text-rose-400 font-medium">{error}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GuardDashboard;
