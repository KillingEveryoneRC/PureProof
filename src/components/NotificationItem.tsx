import type { FC } from "react";

// Define the types of notifications we can have
type NotificationType = "success" | "alert" | "message" | "update";

interface NotificationItemProps {
    title: string;
    message: string;
    time: string;
    type: NotificationType;
    isRead: boolean;
}

// Map each type to a specific Material Symbols icon and color scheme
const notificationStyles = {
    success: {
        icon: "check_circle",
        colorClasses: "select-none text-green-400 bg-green-500/10",
    },
    alert: {
        icon: "warning",
        colorClasses: "select-none text-yellow-400 bg-yellow-500/10",
    },
    message: {
        icon: "mail",
        colorClasses: "select-none text-blue-400 bg-blue-500/10",
    },
    update: {
        icon: "notifications",
        colorClasses: "select-none text-clime bg-clime/10",
    },
};

const NotificationItem: FC<NotificationItemProps> = ({ title, message, time, type, isRead }) => {
    const style = notificationStyles[type] || notificationStyles.update;

    // Apply different styles based on the `isRead` prop
    const readStatusClasses = isRead
        ? "bg-second opacity-60"
        : "bg-third border-clime/20";

    return (
        <div className={`border rounded-2xl p-4 shadow-lg transition-all duration-300 flex items-start gap-4 ${readStatusClasses}`}>
            <div className={`p-2 rounded-full ${style.colorClasses}`}>
                {/* Replaced SVG with Material Symbols Span */}
                <span className="material-symbols-outlined text-2xl">
                    {style.icon}
                </span>
            </div>
            <div className="flex-1">
                <h3 className="text-white font-semibold">{title}</h3>
                <p className="text-zinc-400 text-sm mt-1">{message}</p>
                <span className="text-zinc-500 text-xs mt-2 block">{time}</span>
            </div>
        </div>
    );
};

export default NotificationItem;

