import { type FC, useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";

interface LogEntry {
    event_type: string;
    details: string;
    question_id?: number;
}

const TakeTest: FC = () => {
    const { testId } = useParams();
    const navigate = useNavigate();
    const [step, setStep] = useState<"entry" | "active" | "submitting" | "finished">("entry");
    const [testData, setTestData] = useState<any>(null);
    const [studentName, setStudentName] = useState("");
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, any>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const logs = useRef<LogEntry[]>([]);
    const questionStartTime = useRef<number>(Date.now());
    const questionTimes = useRef<Record<number, number>>({});

    const idleTimer = useRef<any>(null);
    const lastWinWidth = useRef<number>(window.innerWidth);

    useEffect(() => {
        fetch(`http://127.0.0.1:8000/tests/public/${testId}`)
            .then(res => res.ok ? res.json() : null)
            .then(data => data ? setTestData(data) : setError("Test not found"))
            .finally(() => setLoading(false));
    }, [testId]);

    useEffect(() => {
        if (step !== "active" || !testData) return;

        const currentQ = testData.questions[currentQuestionIndex];
        const qId = currentQ.id;

        const resetIdleTimer = () => {
            clearTimeout(idleTimer.current);
            idleTimer.current = setTimeout(() => {
                logs.current.push({
                    event_type: "inactivity",
                    details: "Student was inactive for more than 10 seconds.",
                    question_id: qId
                });
            }, 10000);
        };

        const handleMouseLeave = () => {
            logs.current.push({
                event_type: "mouse_leave",
                details: "Cursor left the browser window (potential second monitor use).",
                question_id: qId
            });
        };

        const handleResize = () => {
            if (Math.abs(window.innerWidth - lastWinWidth.current) > 100) {
                logs.current.push({
                    event_type: "window_resize",
                    details: `Window resized from ${lastWinWidth.current}px to ${window.innerWidth}px. Possible screen splitting.`,
                    question_id: qId
                });
                lastWinWidth.current = window.innerWidth;
            }
        };

        const checkDevTools = () => {
            const threshold = 160;
            if (window.outerWidth - window.innerWidth > threshold || window.outerHeight - window.innerHeight > threshold) {
                logs.current.push({
                    event_type: "devtools_open",
                    details: "Potential browser Developer Tools detected via window dimension variance.",
                    question_id: qId
                });
            }
        };

        const handleVisibility = () => document.hidden && logs.current.push({ event_type: "tab_switch", details: "Window minimized or tab switched.", question_id: qId });
        const handleCopy = () => logs.current.push({ event_type: "copy", details: "Content copy attempt.", question_id: qId });
        const handlePaste = () => logs.current.push({ event_type: "paste", details: "Content paste attempt.", question_id: qId });

        window.addEventListener("mousemove", resetIdleTimer);
        window.addEventListener("keydown", resetIdleTimer);
        document.addEventListener("mouseleave", handleMouseLeave);
        window.addEventListener("resize", handleResize);
        window.addEventListener("resize", checkDevTools);
        document.addEventListener("visibilitychange", handleVisibility);
        document.addEventListener("copy", handleCopy);
        document.addEventListener("paste", handlePaste);

        resetIdleTimer();

        return () => {
            window.removeEventListener("mousemove", resetIdleTimer);
            window.removeEventListener("keydown", resetIdleTimer);
            document.removeEventListener("mouseleave", handleMouseLeave);
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("resize", checkDevTools);
            document.removeEventListener("visibilitychange", handleVisibility);
            document.removeEventListener("copy", handleCopy);
            document.removeEventListener("paste", handlePaste);
            clearTimeout(idleTimer.current);
        };
    }, [step, currentQuestionIndex, testData]);

    const handleStart = () => { if (studentName.trim()) { setStep("active"); questionStartTime.current = Date.now(); } };

    const handleAnswerChange = (val: any, isMultiple = false) => {
        const qId = testData.questions[currentQuestionIndex].id;

        if (isMultiple) {
            setAnswers(prev => {
                const currentSelection = prev[qId] || [];
                if (currentSelection.includes(val)) {
                    return { ...prev, [qId]: currentSelection.filter((v: any) => v !== val) };
                } else {
                    return { ...prev, [qId]: [...currentSelection, val] };
                }
            });
        } else {
            setAnswers(prev => ({ ...prev, [qId]: val }));
        }
    };

    const handleNext = () => {
        const qId = testData.questions[currentQuestionIndex].id;
        const duration = Math.floor((Date.now() - questionStartTime.current) / 1000);
        questionTimes.current[qId] = (questionTimes.current[qId] || 0) + duration;

        if (currentQuestionIndex === testData.questions.length - 1) {
            submitTest();
        } else {
            setCurrentQuestionIndex(p => p + 1);
            questionStartTime.current = Date.now();
        }
    };

    const submitTest = async () => {
        setStep("submitting");
        const payload = {
            test_id: parseInt(testId!),
            student_name: studentName,
            answers: testData.questions.map((q: any) => ({
                question_id: q.id,
                answer_text: JSON.stringify(answers[q.id] || ""),
                time_spent: questionTimes.current[q.id] || 0,
                logs: logs.current.filter(l => l.question_id === q.id)
            }))
        };
        const res = await fetch("http://127.0.0.1:8000/tests/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (res.ok) setStep("finished");
        else { setError("Submission failed"); setStep("active"); }
    };

    if (loading) return <div className="min-h-screen bg-main flex items-center justify-center text-clime animate-pulse">Initializing Exam...</div>;
    if (error) return <div className="min-h-screen bg-main flex items-center justify-center text-white">{error}</div>;

    if (step === "finished") return (
        <div className="min-h-screen bg-main flex items-center justify-center text-center">
            <div className="bg-second p-10 rounded-3xl border border-clime/30 shadow-2xl">
                <span className="material-symbols-outlined text-clime text-6xl mb-4">check_circle</span>
                <h2 className="text-3xl font-bold text-white mb-2">Submitted!</h2>
                <button onClick={() => navigate("/dashboard")} className="mt-6 bg-clime text-black px-8 py-3 rounded-xl font-bold">Return Home</button>
            </div>
        </div>
    );

    const currentQ = testData.questions[currentQuestionIndex];
    const isRequiredFilled = () => {
        const currentAns = answers[currentQ.id];
        if (!currentQ.is_required) return true;
        if (currentQ.type === "multiple") return Array.isArray(currentAns) && currentAns.length > 0;
        return currentAns && currentAns.toString().trim() !== "";
    };

    return (
        <div className="min-h-screen bg-main text-white p-6 flex items-center justify-center relative overflow-hidden">
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-clime/5 blur-[120px] rounded-full pointer-events-none" />

            {step === "entry" ? (
                <div className="bg-second p-10 rounded-3xl border border-white/5 w-full max-w-lg relative z-10 shadow-2xl">
                    <h1 className="text-3xl font-bold mb-6">{testData.title}</h1>
                    <input type="text" placeholder="Full Name" value={studentName} onChange={e => setStudentName(e.target.value)} className="w-full bg-main border border-clime/30 rounded-xl px-5 py-4 text-white mb-4 focus:outline-none focus:border-clime" />
                    <button onClick={handleStart} className="w-full bg-clime text-black py-4 rounded-xl font-bold text-lg hover:opacity-90">Start Examination</button>
                </div>
            ) : step === "active" ? (
                <div className="w-full max-w-3xl relative z-10 animate-fade-in">
                    <div className="flex justify-between items-end mb-6 px-2">
                        <div>
                            <span className="text-clime text-xs font-bold bg-clime/10 px-2 py-1 rounded uppercase">Question {currentQuestionIndex + 1} / {testData.questions.length}</span>
                            <h2 className="text-xl font-bold mt-2 opacity-80">{testData.title}</h2>
                        </div>
                        <div className="text-right">
                            <div className="text-xs text-gray-500 uppercase">Points</div>
                            <div className="text-2xl font-black text-clime">{currentQ.points}</div>
                        </div>
                    </div>

                    <div className="bg-second rounded-3xl p-10 border border-white/10 shadow-2xl select-none">
                        <h3 className="text-2xl font-medium mb-10 leading-relaxed">{currentQ.text}</h3>

                        <div className="space-y-4">
                            {/* --- Short Text Answer --- */}
                            {currentQ.type === "text" && (
                                <input
                                    type="text"
                                    value={answers[currentQ.id] || ""}
                                    onChange={e => handleAnswerChange(e.target.value)}
                                    className="w-full bg-main border border-white/5 rounded-xl px-6 py-4 text-white focus:outline-none focus:border-clime transition"
                                    placeholder="Type your answer here..."
                                />
                            )}

                            {/* --- Long Text Answer --- */}
                            {currentQ.type === "long_text" && (
                                <textarea
                                    value={answers[currentQ.id] || ""}
                                    onChange={e => handleAnswerChange(e.target.value)}
                                    className="w-full bg-main border border-white/5 rounded-2xl p-6 h-48 focus:outline-none focus:border-clime transition resize-none"
                                    placeholder="Write your long response here..."
                                />
                            )}

                            {/* --- Single Choice Answer --- */}
                            {currentQ.type === "single" && currentQ.options.map((opt: any, i: number) => (
                                <label key={i} className={`flex items-center gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all ${answers[currentQ.id] === opt.text ? 'bg-clime/10 border-clime' : 'bg-main/40 border-white/5 hover:bg-main/60'}`}>
                                    <input type="radio" className="hidden" name={`q-${currentQ.id}`} onChange={() => handleAnswerChange(opt.text)} checked={answers[currentQ.id] === opt.text} />
                                    <div className={`w-5 h-5 rounded-full border-2 ${answers[currentQ.id] === opt.text ? 'border-clime bg-clime' : 'border-gray-600'}`}></div>
                                    <span className="font-medium">{opt.text}</span>
                                </label>
                            ))}

                            {/* --- Multiple Choice Answer --- */}
                            {currentQ.type === "multiple" && currentQ.options.map((opt: any, i: number) => {
                                const isChecked = Array.isArray(answers[currentQ.id]) && answers[currentQ.id].includes(opt.text);
                                return (
                                    <label key={i} className={`flex items-center gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all ${isChecked ? 'bg-clime/10 border-clime' : 'bg-main/40 border-white/5 hover:bg-main/60'}`}>
                                        <input type="checkbox" className="hidden" onChange={() => handleAnswerChange(opt.text, true)} checked={isChecked} />
                                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${isChecked ? 'border-clime bg-clime' : 'border-gray-600'}`}>
                                            {isChecked && <span className="material-symbols-outlined text-black text-sm font-bold">check</span>}
                                        </div>
                                        <span className="font-medium">{opt.text}</span>
                                    </label>
                                );
                            })}

                            {/* --- Dropdown Answer --- */}
                            {currentQ.type === "dropdown" && (
                                <select
                                    value={answers[currentQ.id] || ""}
                                    onChange={e => handleAnswerChange(e.target.value)}
                                    className="w-full bg-main border border-white/5 rounded-xl px-6 py-4 text-white focus:outline-none focus:border-clime transition"
                                >
                                    <option value="" disabled>Select an option...</option>
                                    {currentQ.options.map((opt: any, i: number) => (
                                        <option key={i} value={opt.text}>{opt.text}</option>
                                    ))}
                                </select>
                            )}
                        </div>

                        <div className="mt-12 flex justify-between items-center">
                            <span className="text-xs text-red-500 font-bold uppercase tracking-widest animate-pulse flex items-center gap-2">
                                <span className="w-2 h-2 bg-red-600 rounded-full"></span>
                                Integrity Watch Active
                            </span>
                            <button
                                onClick={handleNext}
                                disabled={!isRequiredFilled()}
                                className="bg-clime text-black px-10 py-3 rounded-xl font-bold hover:opacity-90 disabled:opacity-30 transition flex items-center gap-2"
                            >
                                {currentQuestionIndex === testData.questions.length - 1 ? "Submit" : "Next Question"}
                                <span className="material-symbols-outlined">{currentQuestionIndex === testData.questions.length - 1 ? 'send' : 'arrow_forward'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center animate-pulse">
                    <div className="material-symbols-outlined text-clime text-6xl animate-spin">sync</div>
                    <p className="mt-4 font-bold tracking-widest uppercase">Processing Submission...</p>
                </div>
            )}
        </div>
    );
};
export default TakeTest;