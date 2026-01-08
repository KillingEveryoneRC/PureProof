import { type FC, useState, useEffect } from "react";
import QuestionCard, { type QuestionData } from "./QuestionCard.tsx";

interface EditorProps {
    testId?: string | number | null;
    testInfo: { name: string; description: string; tags: string[] };
    questions: QuestionData[];
    setQuestions: any;
    onBack: () => void;
    onFinish: () => void;
    loading: boolean;
    error: string;
    isEdit?: boolean;
}

const QuestionsEditor: FC<EditorProps> = ({ testId, testInfo, questions, setQuestions, onBack, onFinish, loading, error, isEdit }) => {
    const [activeTab, setActiveTab] = useState<"questions" | "settings" | "answers">("questions");
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [selectedSubmissionId, setSelectedSubmissionId] = useState<number | null>(null);
    const [shareText, setShareText] = useState("Share Test");

    const fetchSubmissions = () => {
        if (testId) {
            fetch(`http://127.0.0.1:8000/tests/${testId}/submissions`)
                .then(res => res.ok ? res.json() : [])
                .then(data => setSubmissions(Array.isArray(data) ? data : []))
                .catch(() => setSubmissions([]));
        }
    };

    useEffect(() => {
        if (activeTab === "answers") {
            fetchSubmissions();
        }
    }, [activeTab, testId]);

    const handleShare = () => {
        if (!testId) return;

        // Construct the student examination URL
        const link = `${window.location.origin}/take-test/${testId}`;

        // Use a temporary textarea for copying (more reliable in iframe environments)
        const textArea = document.createElement("textarea");
        textArea.value = link;
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            setShareText("Copied!");
            setTimeout(() => setShareText("Share Test"), 2000);
        } catch (err) {
            console.error('Fallback copy failed', err);
        }
        document.body.removeChild(textArea);
    };

    const handleQuestionChange = (id: string | number, updates: Partial<QuestionData>) => {
        setQuestions((prev: QuestionData[]) => prev.map(q => q.id === id ? { ...q, ...updates } : q));
    };

    const deleteQuestion = (id: string | number) => {
        if (questions.length <= 1) return;
        setQuestions((prev: QuestionData[]) => prev.filter(q => q.id !== id));
    };

    const addNewQuestion = () => {
        const newQuestion: QuestionData = {
            id: crypto.randomUUID(),
            text: "",
            type: "single",
            options: [{ id: crypto.randomUUID(), text: "Option 1" }],
            points: 1,
            required: false
        };
        setQuestions((prev: QuestionData[]) => [...prev, newQuestion]);
    };

    return (
        <div className="bg-main min-h-screen relative text-white pb-20">
            {/* Background Glow */}
            <div className="fixed top-[-10%] left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-clime/10 blur-[120px] rounded-full pointer-events-none z-0" />

            {/* Sticky Header with Navigation */}
            <div className="sticky top-0 z-30 bg-main/80 backdrop-blur-md border-b border-clime/10">
                <div className="max-w-4xl mx-auto px-6">
                    <div className="flex items-center justify-between py-4">
                        <button onClick={onBack} className="text-gray-400 hover:text-white flex items-center gap-1 transition-colors">
                            <span className="material-symbols-outlined">arrow_back</span> Dashboard
                        </button>

                        <h1 className="hidden md:block text-xl font-bold truncate max-w-xs">{testInfo.name || "Untitled Test"}</h1>

                        <div className="flex items-center gap-3">
                            {/* NEW: Share Button */}
                            <button
                                onClick={handleShare}
                                disabled={!testId}
                                className="flex items-center gap-2 border border-clime/50 text-clime px-4 py-2 rounded-lg font-bold hover:bg-clime/10 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                                title={testId ? "Copy test link to clipboard" : "Save the test first to enable sharing"}
                            >
                                <span className="material-symbols-outlined text-[20px]">share</span>
                                <span className="text-sm">{shareText}</span>
                            </button>

                            <button onClick={onFinish} disabled={loading} className="bg-clime text-black px-6 py-2 rounded-lg font-bold hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-clime/20">
                                {loading ? "Saving..." : "Save Test"}
                            </button>
                        </div>
                    </div>
                    <nav className="flex justify-center gap-8 py-2">
                        {["questions", "settings", "answers"].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => { setActiveTab(tab as any); setSelectedSubmissionId(null); }}
                                className={`px-4 py-2 text-sm font-bold uppercase tracking-widest transition-all border-b-2 ${
                                    activeTab === tab ? "text-clime border-clime" : "text-gray-500 border-transparent hover:text-gray-300"
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-6 py-10 relative z-10">
                {/* --- Tab 1: Questions --- */}
                {activeTab === "questions" && (
                    <div className="flex flex-col gap-6 animate-fade-in">
                        <div className="bg-second rounded-lg border-t-8 border-t-clime p-6 shadow-lg mb-4">
                            <h2 className="text-3xl font-bold">{testInfo.name || "Untitled Test"}</h2>
                            <p className="text-gray-400 mt-2">{testInfo.description || "No description provided."}</p>
                        </div>
                        {questions.map((q, idx) => (
                            <QuestionCard key={q.id} index={idx} question={q} onChange={handleQuestionChange} onDelete={deleteQuestion} />
                        ))}
                        <div onClick={addNewQuestion} className="group bg-second/50 border-2 border-dashed border-gray-700 hover:border-clime rounded-2xl p-8 cursor-pointer transition-all flex flex-col items-center hover:bg-clime/5">
                            <span className="material-symbols-outlined text-4xl text-gray-500 group-hover:text-clime transition-transform group-hover:scale-110">add_circle</span>
                            <span className="text-gray-400 group-hover:text-white mt-2 font-semibold">Add New Question</span>
                        </div>
                    </div>
                )}

                {/* --- Tab 2: Settings --- */}
                {activeTab === "settings" && (
                    <div className="bg-second p-12 rounded-2xl border border-white/5 text-center text-gray-500 italic animate-fade-in">
                        Will be added later...
                    </div>
                )}

                {/* --- Tab 3: Answers --- */}
                {activeTab === "answers" && (
                    <div className="flex flex-col gap-4 animate-fade-in">
                        {selectedSubmissionId ? (
                            <SubmissionReview
                                submissionId={selectedSubmissionId}
                                onBack={() => {
                                    setSelectedSubmissionId(null);
                                    fetchSubmissions();
                                }}
                            />
                        ) : (
                            <>
                                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-white">
                                    <span className="material-symbols-outlined text-clime">analytics</span> Student Submissions
                                </h2>
                                {submissions.length === 0 ? (
                                    <div className="bg-second p-12 rounded-2xl text-center text-gray-500 border border-white/5">
                                        No students have submitted this test yet. Share the link to begin receiving data.
                                    </div>
                                ) : (
                                    <div className="grid gap-3">
                                        {submissions.map((sub) => (
                                            <div key={sub.id} onClick={() => setSelectedSubmissionId(sub.id)} className="bg-second p-6 rounded-xl border border-white/5 hover:border-clime/50 cursor-pointer flex justify-between items-center transition-all group">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-main flex items-center justify-center text-clime font-bold border border-clime/20 uppercase">{sub.student_name?.charAt(0) || "?"}</div>
                                                    <div>
                                                        <div className="text-lg font-bold group-hover:text-clime transition-colors flex items-center gap-2">
                                                            {sub.student_name}
                                                            {sub.is_ip_shared && (
                                                                <span className="bg-red-500/10 text-red-500 text-[10px] px-2 py-0.5 rounded border border-red-500/20 flex items-center gap-1">
                                                                    <span className="material-symbols-outlined text-xs">router</span> SHARED IP
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-gray-500">{sub.ip} • {new Date(sub.date).toLocaleString()}</div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    <div className="text-right">
                                                        <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">Grade</div>
                                                        <div className="text-clime font-mono font-bold text-lg">{sub.grade ?? "—"}</div>
                                                    </div>
                                                    <span className="material-symbols-outlined text-gray-600 group-hover:text-clime group-hover:translate-x-1 transition-all">chevron_right</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

// --- SUBMISSION REVIEW COMPONENT ---
const SubmissionReview: FC<{ submissionId: number; onBack: () => void }> = ({ submissionId, onBack }) => {
    const [data, setData] = useState<any>(null);
    const [points, setPoints] = useState<Record<number, number>>({});
    const [submitting, setSubmitting] = useState(false);
    const [activeLogs, setActiveLogs] = useState<{ questionText: string, logs: any[], similarityScore?: number, similarTo?: string } | null>(null);

    useEffect(() => {
        fetch(`http://127.0.0.1:8000/tests/submission/${submissionId}`)
            .then(res => res.json())
            .then(d => {
                setData(d);
                const p: any = {};
                if (d.answers) d.answers.forEach((a: any) => p[a.id] = 0);
                setPoints(p);
            }).catch(console.error);
    }, [submissionId]);

    const handleGrade = async () => {
        setSubmitting(true);
        const total = Object.values(points).reduce((a, b) => a + b, 0);
        try {
            await fetch(`http://127.0.0.1:8000/tests/submission/${submissionId}/grade?total_score=${total}`, { method: 'POST' });
            onBack();
        } catch (e) {
            console.error(e);
        } finally {
            setSubmitting(false);
        }
    };

    if (!data) return (
        <div className="text-center py-20 text-clime animate-pulse flex flex-col items-center gap-4 uppercase font-bold text-sm tracking-widest">
            <span className="material-symbols-outlined animate-spin text-5xl">sync</span> Loading submission...
        </div>
    );

    return (
        <div className="flex flex-col gap-6 animate-fade-in pb-32">
            <button onClick={onBack} className="text-gray-400 hover:text-white flex items-center gap-2 mb-4 w-fit transition-colors">
                <span className="material-symbols-outlined">arrow_back</span> Back to List
            </button>

            <div className="bg-second p-8 rounded-xl border-l-4 border-l-clime shadow-xl flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold">{data.student_name}</h2>
                    <p className="text-gray-400 mt-2">{data.ip} • {new Date(data.date).toLocaleString()}</p>
                </div>
                <div className="text-right">
                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Points Awarded</div>
                    <div className="text-4xl font-black text-clime">{Object.values(points).reduce((a, b) => a + b, 0)}</div>
                </div>
            </div>

            {data.answers && data.answers.map((ans: any, idx: number) => (
                <div key={ans.id} className="bg-second p-8 rounded-2xl border border-white/10 relative group transition-all hover:border-white/20">
                    {(ans.has_detections || (ans.similarity_score && ans.similarity_score > 70)) && (
                        <button
                            onClick={() => setActiveLogs({
                                questionText: ans.question_text,
                                logs: ans.logs,
                                similarityScore: ans.similarity_score,
                                similarTo: ans.similar_to
                            })}
                            className="absolute -top-3 -right-3 p-2 bg-red-600 rounded-full shadow-lg z-20 hover:scale-110 transition-transform flex items-center justify-center cursor-pointer"
                        >
                            <span className="material-symbols-outlined text-white text-xl font-bold">warning</span>
                        </button>
                    )}

                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <span className="text-[10px] text-gray-500 font-mono block mb-1">QUESTION {idx + 1}</span>
                            <h3 className="text-xl font-bold pr-8">{ans.question_text}</h3>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            <span className="px-3 py-1 bg-main rounded text-[10px] font-bold uppercase tracking-widest text-gray-400 border border-white/5 whitespace-nowrap">{ans.question_type.replace('_', ' ')}</span>
                            {ans.similarity_score > 50 && (
                                <div className={`text-[10px] px-2 py-0.5 rounded border font-bold ${ans.similarity_score > 85 ? 'bg-red-500/10 text-red-500 border-red-500/30' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30'}`}>
                                    MATCH: {ans.similarity_score}%
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-main/50 p-6 rounded-xl border border-white/5 mb-8">
                        <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-3">Student Response:</div>
                        <div className="text-lg text-white font-medium leading-relaxed break-words whitespace-pre-wrap">
                            {ans.question_type === 'long_text' ? ans.answer_text : (
                                (() => {
                                    try {
                                        const parsed = JSON.parse(ans.answer_text);
                                        return Array.isArray(parsed) ? parsed.join(", ") : parsed;
                                    } catch { return ans.answer_text || "No answer provided"; }
                                })()
                            )}
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/5 pt-6">
                        <div className="text-sm font-mono text-gray-500">Time Spent: {ans.time_spent}s</div>
                        <div className="flex gap-2 bg-main p-1 rounded-xl border border-white/5">
                            <button onClick={() => setPoints({...points, [ans.id]: 0})} className={`px-6 py-2 rounded-lg font-bold transition-all ${points[ans.id] === 0 ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'text-gray-500 hover:text-white'}`}>0</button>
                            <button onClick={() => setPoints({...points, [ans.id]: ans.points_possible})} className={`px-6 py-2 rounded-lg font-bold transition-all ${points[ans.id] === ans.points_possible ? 'bg-clime text-black shadow-lg shadow-clime/20' : 'text-gray-500 hover:text-clime'}`}>{ans.points_possible}</button>
                        </div>
                    </div>
                </div>
            ))}

            {activeLogs && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6 animate-fade-in" onClick={() => setActiveLogs(null)}>
                    <div className="bg-second border-2 border-red-600/30 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
                        <div className="bg-red-600 p-6 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-white text-3xl">policy</span>
                                <h2 className="text-xl font-black uppercase tracking-tighter">Integrity Report</h2>
                            </div>
                            <button onClick={() => setActiveLogs(null)} className="text-white/70 hover:text-white transition-colors"><span className="material-symbols-outlined text-3xl font-bold">close</span></button>
                        </div>
                        <div className="p-8 overflow-y-auto max-h-[70vh]">
                            {activeLogs.similarityScore && activeLogs.similarityScore > 60 && (
                                <div className="mb-8 bg-red-500/10 border-l-4 border-red-600 p-4 rounded">
                                    <div className="text-[10px] text-red-500 font-black uppercase mb-1">Similarity Warning</div>
                                    <div className="text-white text-sm">Response matches <span className="font-bold">{activeLogs.similarTo}</span>'s answer by <span className="font-bold">{activeLogs.similarityScore}%</span>.</div>
                                </div>
                            )}

                            <div className="mb-8">
                                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Question Context</div>
                                <div className="text-white font-medium italic border-l-4 border-white/10 pl-4 leading-relaxed">{activeLogs.questionText}</div>
                            </div>

                            <div className="space-y-4">
                                {activeLogs.logs.length === 0 ? (
                                    <div className="text-gray-500 text-center py-4">No behavioral logs detected.</div>
                                ) : (
                                    activeLogs.logs.map((l: any, i: number) => (
                                        <div key={i} className="bg-main/50 border border-white/5 rounded-2xl p-5 hover:border-red-600/30 transition-all">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="text-red-500 font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
                                                    {l.type.replace('_', ' ')}
                                                </div>
                                                <span className="material-symbols-outlined text-red-500/50 text-sm">visibility</span>
                                            </div>
                                            <div className="text-gray-300 text-sm leading-relaxed break-words whitespace-pre-wrap">{l.details}</div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                        <div className="p-6 bg-main/30 border-t border-white/5">
                            <button onClick={() => setActiveLogs(null)} className="w-full bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-xl transition-all">Close Report</button>
                        </div>
                    </div>
                </div>
            )}

            <button onClick={handleGrade} disabled={submitting} className="fixed bottom-10 right-10 bg-clime text-black px-12 py-5 rounded-2xl font-black text-xl shadow-2xl shadow-clime/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 z-50 disabled:opacity-50">
                {submitting ? <><span className="material-symbols-outlined animate-spin font-bold">sync</span>Applying...</> : <><span className="material-symbols-outlined font-bold">assignment_turned_in</span>Submit</>}
            </button>
        </div>
    );
};

export default QuestionsEditor;