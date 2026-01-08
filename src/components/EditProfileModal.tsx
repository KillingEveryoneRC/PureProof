import type { FC } from "react";
import { useState } from "react";

// ... (User interface and Modal Props interface are unchanged) ...
interface User {
    id: number;
    username: string;
    email: string;
    profile_image: string | null;
}

interface EditProfileModalProps {
    user: User;
    onClose: () => void;
    onSave: (updatedUser: User) => void;
}

const EditProfileModal: FC<EditProfileModalProps> = ({ user, onClose, onSave }) => {
    // 1. UPDATE FORMDATA STATE
    const [formData, setFormData] = useState({
        new_username: user.username,
        new_avatar: user.profile_image || "",
        current_password: "",
        new_password: "", // <-- ADD THIS
        confirm_new_password: "", // <-- AND THIS
    });
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        if (!formData.current_password) {
            setMessage("❌ You must enter your current password");
            setLoading(false);
            return;
        }

        // 2. ADD FRONTEND PASSWORD MATCH CHECK
        if (formData.new_password && (formData.new_password !== formData.confirm_new_password)) {
            setMessage("❌ New passwords do not match");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch("http://127.0.0.1:8000/auth/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                // 3. UPDATE FETCH BODY
                body: JSON.stringify({
                    email: user.email,
                    current_password: formData.current_password,
                    new_username: formData.new_username,
                    new_avatar: formData.new_avatar,
                    new_password: formData.new_password, // <-- ADD THIS
                    confirm_new_password: formData.confirm_new_password, // <-- AND THIS
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage("✅ Profile updated successfully!");
                onSave(data.user);
                setTimeout(() => {
                    onClose();
                }, 1000);
            } else {
                setMessage(`❌ ${data.detail}`);
            }
        } catch (error) {
            console.error(error);
            setMessage("⚠️ Server connection failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        // Modal Backdrop
        <div
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
            onClick={onClose}
        >
            {/* Modal Content */}
            <div
                className="relative bg-second rounded-2xl shadow-lg p-8 w-full max-w-md flex flex-col gap-6 border-2 border-clime"
                onClick={(e) => e.stopPropagation()}
            >
                <h1 className="text-2xl font-bold text-center">
                    Edit Your <span className="text-clime">Profile</span>
                </h1>

                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-clime transition"
                >
                    <span className="material-symbols-outlined select-none">close</span>
                </button>

                {/* 4. UPDATE THE FORM'S JSX */}
                <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                    <label className="text-sm font-medium text-gray-300">Username</label>
                    <input
                        name="new_username"
                        type="text"
                        placeholder="New Username"
                        value={formData.new_username}
                        onChange={handleChange}
                        className="bg-main border border-clime/20 rounded-lg px-4 py-3 focus:outline-none focus:border-clime transition"
                    />

                    <label className="text-sm font-medium text-gray-300">Profile Picture URL</label>
                    <input
                        name="new_avatar"
                        type="text"
                        placeholder="https://... (leave blank to remove)"
                        value={formData.new_avatar}
                        onChange={handleChange}
                        className="bg-main border border-clime/20 rounded-lg px-4 py-3 focus:outline-none focus:border-clime transition"
                    />

                    <hr className="border-clime/20 my-2" />

                    <label className="text-sm font-medium text-gray-300">Change Password (Optional)</label>
                    <input
                        name="new_password"
                        type="password"
                        placeholder="New Password"
                        value={formData.new_password}
                        onChange={handleChange}
                        className="bg-main border border-clime/20 rounded-lg px-4 py-3 focus:outline-none focus:border-clime transition"
                    />
                    <input
                        name="confirm_new_password"
                        type="password"
                        placeholder="Confirm New Password"
                        value={formData.confirm_new_password}
                        onChange={handleChange}
                        className="bg-main border border-clime/20 rounded-lg px-4 py-3 focus:outline-none focus:border-clime transition"
                    />

                    <hr className="border-clime/20 my-2" />

                    <label className="text-sm font-medium text-gray-300">Current Password</label>
                    <input
                        name="current_password"
                        type="password"
                        placeholder="Enter current password to save"
                        value={formData.current_password}
                        onChange={handleChange}
                        required
                        className="bg-main border border-clime/20 rounded-lg px-4 py-3 focus:outline-none focus:border-clime transition"
                    />

                    <button
                        type="submit"
                        className="bg-clime text-black select-none font-bold py-3 rounded-lg hover:opacity-80 transition mt-2 disabled:opacity-50"
                        disabled={loading}
                    >
                        {loading ? "Saving..." : "Save Changes"}
                    </button>
                </form>

                {message && (
                    <p className="text-center text-sm mt-2 text-gray-300">{message}</p>
                )}
            </div>
        </div>
    );
};

export default EditProfileModal;