import {type FC, useState } from "react";
import NotificationItem from "../components/NotificationItem";
import Glow2 from "../assets/Gradient.png";

interface Notification {
    id: number;
    title: string;
    message: string;
    time: string;
    type: "success" | "alert" | "message" | "update";
    isRead: boolean;
}

const initialNotifications: Notification[] = [
    { id: 1, title: "Test Graded", message: "Your 'Biology' test has been graded and accepted!", time: "5m ago", type: "success", isRead: false },
    { id: 2, title: "Submission Deadline", message: "Your 'Physics Intro' test is due in 24 hours.", time: "1h ago", type: "alert", isRead: false },
    { id: 3, title: "New Message", message: "You received a new message from your instructor.", time: "3h ago", type: "message", isRead: false },
    { id: 4, title: "System Update", message: "The dashboard has been updated with new features.", time: "2d ago", type: "update", isRead: true },
    { id: 5, title: "Test Denied", message: "Your submission for 'Math Basics' was denied.", time: "3d ago", type: "alert", isRead: true },
];

const Notifications: FC = () => {
    // Manage notifications in state so we can update them
    const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);

    const handleMarkAllAsRead = () => {
        setNotifications(
            notifications.map(n => ({ ...n, isRead: true }))
        );
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <>
            {/* Added for the fade-in animation */}
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
            `}</style>

            <div className="min-h-screen relative p-6 md:p-10 flex flex-col items-center overflow-hidden text-white">
                <img
                    src={Glow2}
                    alt="glow"
                    className="absolute -top-1/4 left-1/2 -translate-x-1/2 w-[800px] opacity-30 pointer-events-none select-none"
                />

                <div className="w-full max-w-3xl relative z-10">
                    {/* Header with actions */}
                    <div className="flex justify-between items-center mb-8">
                        <div className="flex items-center gap-4">
                            <h1 className="text-4xl font-bold">Notifications</h1>
                            {unreadCount > 0 && (
                                <span className="bg-clime text-black text-xs font-bold px-2.5 py-1 select-none rounded-full">
                                    {unreadCount} New
                                </span>
                            )}
                        </div>
                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarkAllAsRead}
                                className="text-sm text-clime select-none hover:underline"
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>

                    {/* Notifications List or Empty State */}
                    {notifications.length > 0 ? (
                        <div className="w-full flex flex-col gap-4">
                            {notifications.map((n, index) => (
                                <div key={n.id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                                    <NotificationItem {...n} />
                                </div>
                            ))}
                        </div>
                    ) : (
                        // Empty State
                        <div className="text-center bg-second rounded-2xl p-12 mt-8">
                            <span className="material-symbols-outlined text-6xl text-gray-500">
                                notifications_off
                            </span>
                            <h2 className="mt-4 text-xl font-semibold">All Caught Up!</h2>
                            <p className="text-gray-400">You have no new notifications.</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Notifications;
