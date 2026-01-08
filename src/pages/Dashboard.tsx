import {type FC, useState, useEffect } from "react";
import TestCard from "../components/TestCard";
import { Link } from "react-router-dom";
import Glow2 from "../assets/Gradient.png";

interface BackendTest {
    id: number;
    title: string;
    description: string;
    tags: string[];
    status: "draft" | "submitted" | "reviewed" | "accepted" | "denied";
}

const Dashboard: FC = () => {
    const [createdTests, setCreatedTests] = useState<BackendTest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Modal state
    const [testToDelete, setTestToDelete] = useState<BackendTest | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const recentSubmitted = [
        { title: "English Grammar", description: "Tenses and verbs", status: "submitted" as const },
        { title: "Biology", description: "Cells and DNA", status: "accepted" as const },
    ];

    const fetchTests = async () => {
        try {
            const userStr = localStorage.getItem("user");
            if (!userStr) {
                setError("User session not found.");
                setLoading(false);
                return;
            }
            const user = JSON.parse(userStr);
            const response = await fetch(`http://127.0.0.1:8000/tests/list/${user.id}`);
            if (response.ok) {
                const data = await response.json();
                setCreatedTests(data);
            } else {
                setError("Failed to load your tests.");
            }
        } catch (err) {
            setError("Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTests();
    }, []);

    const handleDeleteTest = async () => {
        if (!testToDelete) return;
        setIsDeleting(true);

        try {
            const response = await fetch(`http://127.0.0.1:8000/tests/${testToDelete.id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setCreatedTests(prev => prev.filter(t => t.id !== testToDelete.id));
                setTestToDelete(null);
            } else {
                setError("Failed to delete the test.");
            }
        } catch (err) {
            setError("Error connecting to server for deletion.");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="min-h-screen text-white p-6 md:p-10 relative overflow-hidden">
            <img
                src={Glow2}
                alt="glow"
                className="absolute -bottom-1/4 left-1/2 -translate-x-1/2 w-[800px] opacity-30 pointer-events-none select-none"
            />

            <header className="mb-12 relative z-10 animate-fade-in">
                <h1 className="text-4xl font-bold tracking-tight">Welcome Back!</h1>
                <p className="text-gray-400 mt-2">Here's an overview of your testing activity.</p>
            </header>

            <section className="relative z-10 mb-12">
                <h2 className="text-2xl font-semibold mb-6 border-l-4 border-clime pl-4">Your Drafts</h2>

                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 text-red-400 rounded-xl flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">error</span>
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    <Link to="/main-info" className="w-full">
                        <div className="bg-second rounded-2xl shadow-lg border-2 border-clime/30 border-dashed hover:border-clime hover:bg-clime/5 transition-all duration-300 flex flex-col items-center justify-center min-h-[180px] w-full text-clime cursor-pointer group">
                            <span className="select-none material-symbols-outlined text-5xl mb-2 group-hover:scale-110 transition-transform">add_circle</span>
                            <span className="select-none font-semibold">Create New Test</span>
                        </div>
                    </Link>

                    {loading ? (
                        [...Array(3)].map((_, i) => (
                            <div key={i} className="bg-second/50 animate-pulse rounded-2xl min-h-[180px] w-full border border-white/5" />
                        ))
                    ) : (
                        createdTests.map((test) => (
                            <Link to={`/main-info?id=${test.id}`} key={test.id} className="w-full block">
                                <TestCard
                                    title={test.title}
                                    description={test.description}
                                    status={test.status}
                                    onDelete={() => setTestToDelete(test)}
                                />
                            </Link>
                        ))
                    )}
                </div>
            </section>

            <section className="relative z-10">
                <h2 className="text-2xl font-semibold mb-6 border-l-4 border-clime pl-4">Submission History</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {recentSubmitted.map((test, i) => (
                        <div className="w-full" key={i}>
                            <TestCard title={test.title} description={test.description} status={test.status} />
                        </div>
                    ))}
                </div>
            </section>

            {/* Deletion Confirmation Modal */}
            {testToDelete && (
                <div
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] animate-fade-in"
                    onClick={() => setTestToDelete(null)}
                >
                    <div
                        className="bg-second rounded-2xl border-2 border-red-500/50 shadow-2xl shadow-red-500/10 p-8 w-full max-w-md flex flex-col gap-6"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex flex-col items-center text-center gap-4">
                            <div className="p-4 bg-red-500/10 rounded-full text-red-500">
                                <span className="material-symbols-outlined text-4xl">warning</span>
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold">Delete Test?</h2>
                                <p className="text-gray-400 mt-2 px-4">
                                    Are you sure you want to delete <span className="text-white font-semibold">"{testToDelete.title}"</span>? This action cannot be undone.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button
                                className="flex-1 px-6 py-3 rounded-xl bg-third hover:bg-zinc-800 text-white font-medium transition-all"
                                onClick={() => setTestToDelete(null)}
                            >
                                No, Cancel
                            </button>
                            <button
                                className="flex-1 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition-all shadow-lg shadow-red-600/20 disabled:opacity-50"
                                onClick={handleDeleteTest}
                                disabled={isDeleting}
                            >
                                {isDeleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;