import type { FC, MouseEvent } from "react";

interface TestCardProps {
    title: string;
    description?: string;
    status?: "draft" | "submitted" | "reviewed" | "accepted" | "denied";
    onDelete?: () => void; // Optional callback for deletion
}

const statusStyles: Record<NonNullable<TestCardProps["status"]>, string> = {
    draft: "bg-clime/10 text-clime border border-clime/30",
    submitted: "bg-blue-500/10 text-blue-400 border border-blue-400/30",
    reviewed: "bg-yellow-500/10 text-yellow-400 border border-yellow-400/30",
    accepted: "bg-green-500/10 text-green-400 border border-green-400/30",
    denied: "bg-red-500/10 text-red-400 border border-red-400/30",
};

const TestCard: FC<TestCardProps> = ({ title, description, status, onDelete }) => {
    const handleDeleteClick = (e: MouseEvent) => {
        // Prevent clicking the card (which navigates to edit page)
        e.preventDefault();
        e.stopPropagation();
        if (onDelete) onDelete();
    };

    return (
        <div className="group relative bg-second rounded-2xl p-6 shadow-lg border-2 border-transparent hover:border-clime/50 hover:shadow-clime/20 transition-all duration-300 flex flex-col justify-between min-h-[180px] w-full">
            {/* Delete Button - Visible on Hover */}
            {onDelete && (
                <button
                    onClick={handleDeleteClick}
                    className="absolute top-4 right-4 p-2 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 z-20 flex items-center justify-center border border-red-500/20 shadow-lg shadow-red-500/10"
                    title="Delete Test"
                >
                    <span className="material-symbols-outlined text-xl">delete</span>
                </button>
            )}

            {/* Title and description */}
            <div className="flex flex-col gap-2">
                <h3 className="text-xl font-bold select-none text-white pr-10">{title}</h3>
                {description && <p className="text-gray-400 select-none text-sm line-clamp-2">{description}</p>}
            </div>

            {/* Status pill */}
            {status && (
                <div className="mt-4">
                    <span
                        className={`inline-block px-3 py-1 select-none text-xs font-semibold rounded-full ${statusStyles[status]}`}
                    >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                </div>
            )}
        </div>
    );
};

export default TestCard;