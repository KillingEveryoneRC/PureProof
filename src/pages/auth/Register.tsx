import type { FC } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import Glow2 from "../../assets/Gradient.png";

const Register: FC = () => {
    // --- NO CHANGES TO ANY LOGIC ---
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: ""
    });
    const [message, setMessage] = useState("");
    const navigate = useNavigate(); // Added for potential future use like redirect after register

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("");

        if (formData.password !== formData.confirmPassword) {
            setMessage("Passwords do not match");
            return;
        }

        try {
            const response = await fetch("http://127.0.0.1:8000/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: formData.username,
                    email: formData.email,
                    password: formData.password,
                }),
            });

            const data = await response.json();
            if (response.ok) {
                setMessage("✅ Account created successfully! You can now log in.");
                // Optional: Redirect to login after a delay
                // setTimeout(() => navigate("/login"), 2000);
            } else {
                setMessage("❌ " + data.detail);
            }
        } catch (error) {
            setMessage("⚠️ Server connection failed");
        }
    };
    // --- END OF LOGIC ---

    // --- NEW IMPROVED JSX STARTS HERE ---
    return (
        <>
            <style>{`
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: fadeIn 0.6s ease-out forwards; }
            `}</style>
            <div className="bg-main min-h-screen flex items-center justify-center relative overflow-hidden text-white p-4">
                <img src={Glow2} alt="glow" className="select-none absolute -top-1/4 left-1/2 -translate-x-1/2 w-[1000px] opacity-20 pointer-events-none" />
                <img src={Glow2} alt="glow" className="select-none absolute -bottom-1/4 left-1/2 -translate-x-1/2 w-[1000px] opacity-20 pointer-events-none" />

                <div className="relative z-10 w-full max-w-4xl flex bg-second rounded-2xl shadow-2xl shadow-clime/10 border border-clime/20 overflow-hidden">

                    {/* Left Side - Branding */}
                    <div className="hidden md:flex flex-col justify-center items-center w-1/2 bg-main p-12 text-center border-r border-clime/10">
                        <div className="bg-clime/10 p-3 rounded-lg mb-4 animate-fade-in">
                            <svg className="w-12 h-12 text-clime" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 2L3 5V11C3 16.5 7.5 21.5 12 22C16.5 21.5 21 16.5 21 11V5L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <h1 className="text-3xl font-bold animate-fade-in" style={{ animationDelay: '100ms' }}>Join PureProof</h1>
                        <p className="text-gray-400 mt-2 animate-fade-in" style={{ animationDelay: '200ms' }}>
                            Create your account to ensure academic integrity.
                        </p>
                    </div>

                    {/* Right Side - Form */}
                    <div className="w-full md:w-1/2 p-8 md:p-12">
                        <div className="animate-fade-in" style={{ animationDelay: '300ms' }}>
                            <h2 className="text-3xl font-bold text-white mb-2">
                                Create Account
                            </h2>
                            <p className="text-gray-400 mb-8">Start your journey towards fair testing.</p>
                        </div>

                        <form className="flex flex-col gap-6 animate-fade-in" style={{ animationDelay: '400ms' }} onSubmit={handleSubmit}>
                            {/* Username field */}
                            <div className="relative">
                                <span className="select-none material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-clime">person</span>
                                <input
                                    name="username"
                                    type="text"
                                    placeholder="Username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    className="bg-main border border-clime/20 rounded-lg pl-12 pr-4 py-3 w-full focus:outline-none focus:border-clime transition"
                                />
                            </div>

                            {/* Email field */}
                            <div className="relative">
                                <span className="select-none material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-clime">mail</span>
                                <input
                                    name="email"
                                    type="email"
                                    placeholder="Email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="bg-main border border-clime/20 rounded-lg pl-12 pr-4 py-3 w-full focus:outline-none focus:border-clime transition"
                                />
                            </div>

                            {/* Password field */}
                            <div className="relative">
                                <span className="select-none material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-clime">lock</span>
                                <input
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="bg-main border border-clime/20 rounded-lg pl-12 pr-12 py-3 w-full focus:outline-none focus:border-clime transition"
                                />
                                <span
                                    className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-clime transition select-none"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? "visibility_off" : "visibility"}
                                </span>
                            </div>

                            {/* Confirm Password field */}
                            <div className="relative">
                                <span className="select-none material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-clime">lock</span>
                                <input
                                    name="confirmPassword"
                                    type="password"
                                    placeholder="Confirm Password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className="bg-main border border-clime/20 rounded-lg pl-12 pr-4 py-3 w-full focus:outline-none focus:border-clime transition"
                                />
                            </div>

                            <button
                                type="submit"
                                className="select-none w-full bg-clime text-black font-bold py-3 rounded-lg hover:opacity-90 transition-transform hover:scale-105 mt-2"
                            >
                                Create Account
                            </button>
                        </form>

                        {message && (
                            <p className="text-center text-sm mt-6 text-gray-300 animate-fade-in">{message}</p>
                        )}

                        <div className="text-center text-sm text-gray-400 mt-8 animate-fade-in" style={{ animationDelay: '500ms' }}>
                            Already have an account?{" "}
                            <Link to="/login" className="font-semibold text-clime hover:underline transition">
                                Log In
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Register;
