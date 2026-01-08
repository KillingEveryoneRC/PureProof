import type { FC } from "react";
import Glow2 from "../../assets/Gradient.png";

interface MainInfoProps {
    data: { name: string; description: string; tags: string[] };
    setData: (data: any) => void;
    onNext: () => void;
    isEdit?: boolean; // New prop
}

const MainInfo: FC<MainInfoProps> = ({ data, setData, onNext, isEdit }) => {
    const allTags = ["Math", "Physics", "Biology", "History", "English", "Chemistry", "Art"];

    const toggleTag = (tag: string) => {
        const newTags = data.tags.includes(tag)
            ? data.tags.filter(t => t !== tag)
            : [...data.tags, tag];
        setData({ ...data, tags: newTags });
    };

    return (
        <div className="bg-main min-h-screen flex items-center justify-center relative overflow-hidden text-white p-4">
            <img src={Glow2} alt="glow" className="select-none absolute -top-1/4 left-1/2 -translate-x-1/2 w-[1000px] opacity-20 pointer-events-none" />

            <div className="relative z-10 bg-second rounded-2xl shadow-2xl shadow-clime/10 border border-clime/20 p-8 md:p-12 w-full max-w-2xl flex flex-col gap-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        {isEdit ? "Edit Test Details" : "Create a New Test"}
                    </h1>
                    <p className="text-gray-400">
                        {isEdit ? "Update the name, description, and tags for your test." : "Step 1: Main Details"}
                    </p>
                </div>

                <form className="flex flex-col gap-6" onSubmit={(e) => { e.preventDefault(); onNext(); }}>
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-gray-300">Test Name</label>
                        <div className="relative">
                            <span className="select-none material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-clime">title</span>
                            <input
                                required
                                type="text"
                                placeholder="e.g., Final Physics Exam"
                                value={data.name}
                                onChange={(e) => setData({ ...data, name: e.target.value })}
                                className="bg-main border border-clime/20 rounded-lg pl-12 pr-4 py-3 w-full focus:outline-none focus:border-clime transition"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-gray-300">Description</label>
                        <div className="relative">
                            <span className="select-none material-symbols-outlined absolute left-4 top-4 text-clime">description</span>
                            <textarea
                                placeholder="Summary..."
                                value={data.description}
                                onChange={(e) => setData({ ...data, description: e.target.value })}
                                className="bg-main border border-clime/20 rounded-lg pl-12 pr-4 py-3 w-full focus:outline-none focus:border-clime transition resize-none h-32"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <label className="text-sm font-medium text-gray-300">Select Tags</label>
                        <div className="select-none flex flex-wrap gap-3">
                            {allTags.map(tag => (
                                <button
                                    key={tag}
                                    type="button"
                                    onClick={() => toggleTag(tag)}
                                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition ${
                                        data.tags.includes(tag) ? "bg-clime text-black border-clime" : "border-clime/30 text-gray-400 hover:bg-clime/10"
                                    }`}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button type="submit" className="select-none flex items-center justify-center gap-2 w-full bg-clime text-black font-bold py-3 rounded-lg hover:opacity-90 transition mt-4 shadow-lg shadow-clime/10">
                        {isEdit ? "Next: Review Questions" : "Next: Add Questions"}
                        <span className="material-symbols-outlined">arrow_forward</span>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default MainInfo;