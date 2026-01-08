import {type FC, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import MainInfo from "./MainInfo.tsx";
import QuestionsEditor from "./QuestionsEditor.tsx";
import type {QuestionData} from "./QuestionCard.tsx";

const CreateTest: FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [isInitialLoading, setIsInitialLoading] = useState(false);
    const [error, setError] = useState("");

    // Tracks if we are editing an existing test
    const [currentTestId, setCurrentTestId] = useState<string | null>(null);

    const [testInfo, setTestInfo] = useState({
        name: "",
        description: "",
        tags: [] as string[],
    });

    const [questions, setQuestions] = useState<QuestionData[]>([
        {
            id: crypto.randomUUID(),
            text: "",
            type: "single",
            options: [{ id: crypto.randomUUID(), text: "Option 1" }],
            points: 1,
            required: false
        }
    ]);

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const testId = queryParams.get("id");

        if (testId) {
            setCurrentTestId(testId);
            const loadTestData = async () => {
                setIsInitialLoading(true);
                try {
                    const response = await fetch(`http://127.0.0.1:8000/tests/${testId}`);
                    if (response.ok) {
                        const data = await response.json();
                        setTestInfo({
                            name: data.title,
                            description: data.description,
                            tags: data.tags
                        });
                        setQuestions(data.questions);
                    } else {
                        setError("Failed to load test data.");
                    }
                } catch (err) {
                    setError("Could not connect to server.");
                } finally {
                    setIsInitialLoading(false);
                }
            };
            loadTestData();
        }
    }, [location.search]);

    const handleFinish = async () => {
        setLoading(true);
        setError("");

        const userStr = localStorage.getItem("user");
        if (!userStr) {
            setError("User not found. Please log in again.");
            setLoading(false);
            return;
        }
        const user = JSON.parse(userStr);

        const payload = {
            owner_id: user.id,
            title: testInfo.name,
            description: testInfo.description,
            tags: testInfo.tags,
            questions: questions.map(q => ({
                text: q.text || "Untitled Question",
                type: q.type,
                points: q.points,
                required: q.required,
                options: q.type !== 'long_text' ? q.options.map(opt => ({
                    text: opt.text,
                    isCorrect: false // Automatic grading disabled per recent requirements
                })) : []
            }))
        };

        try {
            const url = currentTestId
                ? `http://127.0.0.1:8000/tests/${currentTestId}`
                : "http://127.0.0.1:8000/tests/create";

            const method = currentTestId ? "PUT" : "POST";

            const response = await fetch(url, {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                navigate("/dashboard");
            } else {
                const data = await response.json();
                setError(data.detail || "Failed to save test");
            }
        } catch (err) {
            setError("Connection to server failed.");
        } finally {
            setLoading(false);
        }
    };

    if (isInitialLoading) {
        return (
            <div className="min-h-screen bg-main flex items-center justify-center text-clime">
                <div className="flex flex-col items-center gap-4 animate-pulse">
                    <span className="material-symbols-outlined animate-spin text-5xl">sync</span>
                    <p className="font-bold tracking-widest uppercase text-sm">Loading Test Data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-main">
            {step === 1 ? (
                <MainInfo
                    data={testInfo}
                    setData={setTestInfo}
                    onNext={() => setStep(2)}
                    isEdit={!!currentTestId}
                />
            ) : (
                <QuestionsEditor
                    testId={currentTestId} // CRITICAL FIX: Passing the ID to handle Answers tab data
                    testInfo={testInfo}
                    questions={questions}
                    setQuestions={setQuestions}
                    onBack={() => setStep(1)}
                    onFinish={handleFinish}
                    loading={loading}
                    error={error}
                    isEdit={!!currentTestId}
                />
            )}
        </div>
    );
};

export default CreateTest;