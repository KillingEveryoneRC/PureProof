import type { FC } from "react";
import Gradient from "../assets/Gradient.png";
import { Link } from "react-router-dom";

const FeatureCard: FC<{ icon: string; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-second rounded-2xl p-8 text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-clime/20">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-clime/10 mb-6">
            <span className="select-none material-symbols-outlined text-4xl text-clime">
                {icon}
            </span>
        </div>
        <h3 className="text-xl font-bold mb-3">{title}</h3>
        <p className="text-gray-400">{children}</p>
    </div>
);

const Home: FC = () => {
    return (
        <>
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fadeIn 0.8s ease-out forwards;
                    opacity: 0;
                }
            `}</style>

            <div className="min-h-screen bg-main text-white flex flex-col">
                <section className="relative flex flex-col items-center justify-center text-center py-32 px-6 overflow-hidden">
                    <img
                        src={Gradient}
                        alt="gradient"
                        className="select-none absolute -top-1/4 -translate-x-1/2 left-1/2 w-[800px] opacity-30 pointer-events-none"
                    />
                    <div className="relative z-10 animate-fade-in">
                        <h1 className="text-5xl md:text-6xl font-extrabold">
                            The Future of <span className="text-clime">Academic Integrity</span>
                        </h1>
                        <p className="text-lg text-gray-300 mt-6 max-w-2xl mx-auto">
                            PureProof is a modern anti-cheating platform designed to keep exams and tests fair and secure worldwide.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 mt-10 justify-center">
                            <Link
                                to="/register"
                                className="select-none px-8 py-4 rounded-xl bg-clime hover:opacity-90 text-black font-bold transition-transform hover:scale-105 text-center text-lg"
                            >
                                Get Started
                            </Link>
                            <Link
                                to="/dashboard"
                                className="select-none px-8 py-4 rounded-xl border-2 border-clime/50 text-white hover:bg-clime/10 font-medium transition text-center text-lg"
                            >
                                View Dashboard
                            </Link>
                        </div>
                    </div>
                </section>

                <section className="py-24 px-6 md:px-10 bg-second rounded-4xl">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16 animate-fade-in" style={{ animationDelay: '200ms' }}>
                            <h2 className="text-4xl font-bold">How We Prevent<span className="text-clime"> Cheating</span></h2>
                            <p className="text-gray-400 mt-4">Our multi-layered approach ensures a secure testing environment.</p>
                        </div>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            <div className="animate-fade-in" style={{ animationDelay: '400ms' }}><FeatureCard icon="keyboard" title="Typing Speed Monitoring">Track unusual typing speed changes to detect suspicious activity.</FeatureCard></div>
                            <div className="animate-fade-in" style={{ animationDelay: '500ms' }}><FeatureCard icon="content_paste_off" title="Copy & Paste Detection">Identify and flag attempts to copy or paste text during exams.</FeatureCard></div>
                            <div className="animate-fade-in" style={{ animationDelay: '600ms' }}><FeatureCard icon="visibility_off" title="Page Focus Tracking">Ensure students stay on the exam page and don’t switch tabs.</FeatureCard></div>
                            <div className="animate-fade-in" style={{ animationDelay: '700ms' }}><FeatureCard icon="smart_toy" title="AI Writing Detection">Scan answers to detect traces of AI-generated content.</FeatureCard></div>
                            <div className="animate-fade-in" style={{ animationDelay: '800ms' }}><FeatureCard icon="devices" title="Suspicious Device Login">Prevent access from multiple IPs or unauthorized devices.</FeatureCard></div>
                            <div className="animate-fade-in" style={{ animationDelay: '900ms' }}><FeatureCard icon="rule" title="Answer Comparison">Analyze patterns and compare student responses for anomalies.</FeatureCard></div>
                        </div>
                    </div>
                </section>

                <section className="py-24 px-6 md:px-10">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-16 animate-fade-in">
                            <h2 className="text-4xl font-bold">Simple Steps to <span className="text-clime">Get Started</span></h2>
                        </div>
                        <div className="flex flex-col md:flex-row justify-between items-center gap-8 text-center">
                            <div className="flex flex-col items-center animate-fade-in" style={{ animationDelay: '200ms' }}>
                                <div className="select-none flex items-center justify-center w-20 h-20 rounded-full bg-second border-2 border-clime text-clime text-3xl font-bold mb-4">1</div>
                                <h3 className="text-xl font-semibold">Create a Test</h3>
                                <p className="text-gray-400 mt-2 max-w-xs">Easily build and customize your test with our intuitive editor.</p>
                            </div>
                            <div className="h-1 w-20 bg-clime/30 md:h-20 md:w-1 animate-fade-in" style={{ animationDelay: '400ms' }}></div>
                            <div className="flex flex-col items-center animate-fade-in" style={{ animationDelay: '600ms' }}>
                                <div className="select-none flex items-center justify-center w-20 h-20 rounded-full bg-second border-2 border-clime text-clime text-3xl font-bold mb-4">2</div>
                                <h3 className="text-xl font-semibold">Invite Students</h3>
                                <p className="text-gray-400 mt-2 max-w-xs">Securely invite participants with unique access codes.</p>
                            </div>
                            <div className="h-1 w-20 bg-clime/30 md:h-20 md:w-1 animate-fade-in" style={{ animationDelay: '800ms' }}></div>
                            <div className="flex flex-col items-center animate-fade-in" style={{ animationDelay: '1000ms' }}>
                                <div className="select-none flex items-center justify-center w-20 h-20 rounded-full bg-second border-2 border-clime text-clime text-3xl font-bold mb-4">3</div>
                                <h3 className="text-xl font-semibold">Get Results</h3>
                                <p className="text-gray-400 mt-2 max-w-xs">Receive detailed reports with integrity scores and insights.</p>
                            </div>
                        </div>
                    </div>
                </section>

                <footer className="border-t border-clime/10 mt-auto py-8">
                    <div className="max-w-6xl mx-auto text-center text-gray-500">
                        <p>&copy; {new Date().getFullYear()} PureProof. The pinnacle of exam security.</p>
                    </div>
                </footer>
            </div>
        </>
    );
};

export default Home;
