import type { FC } from "react";
import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

interface User {
    username: string;
    profile_image: string | null;
}

const SidebarLink: FC<{ to: string; icon: string; label: string }> = ({ to, icon, label }) => {
    const location = useLocation();
    const isActive = location.pathname === to;

    const activeClasses = "bg-clime text-black shadow-lg shadow-clime/30";
    const inactiveClasses = "text-gray-400 hover:bg-third hover:text-white";

    return (
        <Link
            to={to}
            className={`flex items-center gap-4 p-3 rounded-lg transition-all duration-200 font-semibold ${isActive ? activeClasses : inactiveClasses}`}
        >
            <span className="material-symbols-outlined">{icon}</span>
            <span>{label}</span>
        </Link>
    );
};

const Sidebar: FC = () => {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, [useLocation()]);

    return (
        <div className="select-none sticky top-0 h-screen w-64 bg-second text-white p-5 flex flex-col">
            <div className="flex items-center gap-3 mb-12 px-2">
                <div className="bg-clime/10 p-2 rounded-lg">
                    <svg className="w-8 h-8 text-clime" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2L3 5V11C3 16.5 7.5 21.5 12 22C16.5 21.5 21 16.5 21 11V5L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
                <span className="text-2xl font-bold">PureProof</span>
            </div>

            <nav className="flex flex-col gap-4">
                <SidebarLink to="/" icon="home" label="Home" />
                <SidebarLink to="/dashboard" icon="dashboard" label="Dashboard" />
                <SidebarLink to="/notifications" icon="notifications" label="Notifications" />
            </nav>

            <div className="mt-auto">
                <hr className="border-t border-clime/10 mb-4" />

                {user ? (
                    <Link to="/profile" className="flex items-center gap-3 hover:bg-third p-2 rounded-lg transition-colors">
                        <img
                            src={user.profile_image || `https://tr.rbxcdn.com/180DAY-d4a6d1564bf7c0e65447501bdb3cc584/420/420/FaceAccessory/Webp/noFilter`}
                            alt="avatar"
                            className="w-10 h-10 rounded-full"
                        />
                        <div>
                            <span className="font-semibold text-white">{user.username}</span>
                            <span className="text-xs text-gray-400 block">View Profile</span>
                        </div>
                    </Link>
                ) : (

                    <div className="flex flex-col gap-2">
                        <Link
                            to="/login"
                            className="w-full text-center px-4 py-3 rounded-lg bg-clime hover:opacity-90 text-black font-bold transition"
                        >
                            Sign In
                        </Link>
                        <Link
                            to="/register"
                            className="w-full text-center px-4 py-3 rounded-lg bg-third hover:bg-clime/10 text-white font-medium transition"
                        >
                            Register
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Sidebar;
