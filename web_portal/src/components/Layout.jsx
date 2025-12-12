import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, Plus, Activity, Users, Settings, LogOut
} from 'lucide-react';

const Layout = ({ children }) => {
    const location = useLocation();

    return (
        <div className="h-screen bg-page text-text-dark flex font-sans overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col z-20 shadow-sm shrink-0 h-full">
                <div className="p-6 flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
                        <LayoutDashboard size={20} className="text-white" />
                    </div>
                    <span className="text-xl font-bold text-text-dark tracking-tight">
                        Parkify Admin
                    </span>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-1">
                    <NavItem to="/dashboard" icon={<LayoutDashboard size={20} />} label="Dashboard" active={location.pathname === '/dashboard'} />
                    <NavItem to="/add-property" icon={<Plus size={20} />} label="Add Property" active={location.pathname === '/add-property'} />
                    <NavItem to="/analytics" icon={<Activity size={20} />} label="Analytics" active={location.pathname === '/analytics'} />
                    <NavItem to="/customers" icon={<Users size={20} />} label="Customers" active={location.pathname === '/customers'} />
                </nav>

                <div className="p-4 border-t border-gray-100 space-y-1">
                    <NavItem to="/settings" icon={<Settings size={20} />} label="Settings" active={location.pathname === '/settings'} />
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors duration-200">
                        <LogOut size={20} />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto relative z-10 w-full">
                {children}
            </main>
        </div>
    );
};

const NavItem = ({ to, icon, label, active }) => (
    <Link
        to={to}
        className={`
            flex items-center gap-3 px-4 py-3 rounded-lg mx-2 transition-all duration-200
            ${active
                ? 'bg-primary/10 text-primary font-semibold'
                : 'text-gray-500 hover:bg-gray-50 hover:text-text-dark'}
        `}
    >
        {icon}
        <span className="text-sm">{label}</span>
    </Link>
);

export default Layout;
