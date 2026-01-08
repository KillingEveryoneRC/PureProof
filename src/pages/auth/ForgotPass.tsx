import type { FC } from "react";
import { Link } from "react-router-dom";
import Glow2 from "../../assets/Gradient.png";

const ForgotPass: FC = () => {
    // --- NO LOGIC CHANGES NEEDED ---

    return (
        <>
            <style>{`
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: fadeIn 0.6s ease-out forwards; }
            `}</style>
            <div className="bg-main min-h-screen flex items-center justify-center relative overflow-hidden text-white p-4">
                <img src={Glow2} alt="glow" className="select-none absolute top-0 left-0 w-[1000px] opacity-20 pointer-events-none" />
                <img src={Glow2} alt="glow" className="select-none absolute bottom-0 right-0 w-[1000px] opacity-20 pointer-events-none" />

                <div className="relative z-10 w-full max-w-md animate-fade-in">
                    <div className="bg-second rounded-2xl shadow-2xl shadow-clime/10 border border-clime/20 p-8 md:p-12 text-center">

                        {/* Large, expressive icon */}
                        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-clime/10 mb-6">
                            <span className="select-none icon_dead material-symbols-outlined text-6xl text-clime opacity-80">
                                sentiment_very_dissatisfied
                            </span>
                        </div>

                        <h1 className="text-4xl font-bold text-white mb-4">
                            Forgot Password?
                        </h1>

                        <p className="text-gray-400 text-lg mb-8">
                            Don’t worry, it happens. Maybe it ran away to join a circus 🎪 or went on a secret mission.
                        </p>

                        <Link
                            to="/login"
                            className="select-none inline-block w-full bg-clime text-black font-bold py-4 rounded-lg hover:opacity-90 transition-transform hover:scale-105"
                        >
                            Back to Login
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ForgotPass;
