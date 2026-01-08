import type { FC } from "react";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import EditProfileModal from "../../src/components/EditProfileModal.tsx";
import Glow2 from "../assets/Gradient.png"; // Import the glow image

// We define the default avatar URL here
const DEFAULT_AVATAR = "https://tr.rbxcdn.com/180DAY-d4a6d1564bf7c0e65447501bdb3cc584/420/420/FaceAccessory/Webp/noFilter";

// This is the shape of the data from localStorage
interface UserData {
    id: number;
    username: string;
    email: string;
    profile_image: string | null;
}

// This is the shape of the data for display (with temp data)
interface UserProfileDisplay {
    username: string;
    avatar: string;
    email: string; // Added for display
    stats: { // Added for display
        completed: number;
        inProgress: number;
        averageScore: number;
    };
    recentTests: string[];
}

const Profile: FC = () => {
    const navigate = useNavigate();
    const [realUser, setRealUser] = useState<UserData | null>(null);
    const [displayUser, setDisplayUser] = useState<UserProfileDisplay | null>(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

    useEffect(() => {
        const storedUserJSON = localStorage.getItem("user");

        if (storedUserJSON) {
            const parsedUser: UserData = JSON.parse(storedUserJSON);
            setRealUser(parsedUser);

            // Updated this object to provide the necessary data for the new layout
            setDisplayUser({
                username: parsedUser.username,
                avatar: parsedUser.profile_image || DEFAULT_AVATAR,
                email: parsedUser.email, // Added email
                stats: { completed: 12, inProgress: 3, averageScore: 88 }, // Added mock stats
                recentTests: ["Math Basics", "History 101", "Physics Intro"],
            });
        }
        setLoading(false);
    }, []);

    const handleProfileUpdate = (updatedUser: UserData) => {
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setRealUser(updatedUser);
        if (displayUser) {
            setDisplayUser({
                ...displayUser,
                username: updatedUser.username,
                email: updatedUser.email,
                avatar: updatedUser.profile_image || DEFAULT_AVATAR,
            });
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        navigate("/");
    };

    if (loading) {
        return <div className="min-h-screen text-white p-10">Loading profile...</div>;
    }

    if (!realUser || !displayUser) {
        return (
            <div className="min-h-screen text-white p-10">
                <h1 className="text-2xl">You are not logged in.</h1>
                <Link to="/login" className="text-clime hover:underline">
                    Please log in to see your profile.
                </Link>
            </div>
        );
    }

    // --- NEW IMPROVED JSX STARTS HERE ---
    return (
        <>
            <style>{`
                @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
            `}</style>
            <div className="min-h-screen text-white p-6 md:p-10 relative overflow-hidden">
                <img src={Glow2} alt="glow" className="absolute -top-1/4 left-1/2 -translate-x-1/2 w-[800px] opacity-30 pointer-events-none select-none" />

                <div className="relative z-10">
                    <header className="mb-8 animate-fade-in">
                        <h1 className="text-4xl font-bold">Profile & Settings</h1>
                        <p className="text-gray-400 mt-2">Manage your account details and view your activity.</p>
                    </header>

                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* --- LEFT COLUMN: PROFILE CARD --- */}
                        <aside className="lg:w-1/3 xl:w-1/4 animate-fade-in" style={{ animationDelay: '100ms' }}>
                            <div className="bg-second rounded-2xl p-6 text-center sticky top-10">
                                <img src={displayUser.avatar} alt="avatar" className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-clime/50 shadow-lg shadow-clime/20" />
                                <h2 className="text-2xl font-bold text-white">{displayUser.username}</h2>
                                <p className="text-gray-400 text-sm">{displayUser.email}</p>

                                <hr className="border-t border-clime/20 my-6" />

                                <div className="flex flex-col gap-3">
                                    <button onClick={() => setIsModalOpen(true)} className="select-none flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-clime hover:opacity-80 text-black font-bold transition">
                                        <span className="material-symbols-outlined">settings</span>
                                        Edit Profile
                                    </button>
                                    <button onClick={() => setIsLogoutModalOpen(true)} className="select-none flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl border border-red-500 text-red-500 hover:bg-red-500/20 font-medium transition">
                                        <span className="material-symbols-outlined">logout</span>
                                        Exit
                                    </button>
                                </div>
                            </div>
                        </aside>

                        {/* --- RIGHT COLUMN: ACTIVITY --- */}
                        <main className="flex-1 animate-fade-in" style={{ animationDelay: '200ms' }}>
                            {/* Statistics Section */}
                            <section className="mb-10">
                                <h3 className="text-2xl font-semibold mb-6 border-l-4 border-clime pl-4">Statistics</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-second rounded-2xl p-6 flex items-center gap-4">
                                        <span className="select-none material-symbols-outlined text-4xl text-clime">task_alt</span>
                                        <div>
                                            <div className="text-3xl font-bold">{displayUser.stats.completed}</div>
                                            <div className="text-gray-400">Tests Completed</div>
                                        </div>
                                    </div>
                                    <div className="bg-second rounded-2xl p-6 flex items-center gap-4">
                                        <span className="select-none material-symbols-outlined text-4xl text-clime">donut_large</span>
                                        <div>
                                            <div className="text-3xl font-bold">{displayUser.stats.inProgress}</div>
                                            <div className="text-gray-400">In Progress</div>
                                        </div>
                                    </div>
                                    <div className="bg-second rounded-2xl p-6 flex items-center gap-4">
                                        <span className="select-none material-symbols-outlined text-4xl text-clime">percent</span>
                                        <div>
                                            <div className="text-3xl font-bold">{displayUser.stats.averageScore}</div>
                                            <div className="text-gray-400">Average Score</div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Recent Activity Section */}
                            <section>
                                <h3 className="text-2xl font-semibold mb-6 border-l-4 border-clime pl-4">Recent Activity</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                    {displayUser.recentTests.map((test, i) => (
                                        <div key={i} className="bg-second rounded-xl p-6 shadow-lg hover:-translate-y-1 transition-transform duration-300">
                                            <h4 className="font-bold text-lg">{test}</h4>
                                            <p className="text-sm text-gray-400 mt-2">Short description.</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </main>
                    </div>
                </div>

                {/* --- MODALS (These remain at the end, unchanged) --- */}
                {isModalOpen && (
                    <EditProfileModal
                        user={realUser}
                        onClose={() => setIsModalOpen(false)}
                        onSave={handleProfileUpdate}
                    />
                )}
                {isLogoutModalOpen && (
                    <div
                        className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
                        onClick={() => setIsLogoutModalOpen(false)}
                    >
                        <div
                            className="relative bg-second rounded-2xl shadow-lg p-8 w-full max-w-sm flex flex-col gap-6 border-2 border-clime"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h1 className="text-2xl font-bold text-center">Log Out?</h1>
                            <p className="text-center text-gray-300">Are you sure you want to log out?</p>
                            <div className="flex gap-4 mt-2">
                                <button
                                    className="select-none w-full px-6 py-3 rounded-xl border border-clime text-clime hover:bg-third font-medium transition"
                                    onClick={() => setIsLogoutModalOpen(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="select-none w-full px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition"
                                    onClick={handleLogout}
                                >
                                    Log Out
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default Profile;

