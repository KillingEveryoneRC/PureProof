import type { FC } from "react";

export type QuestionType = "single" | "multiple" | "text" | "long_text" | "dropdown";

export interface Option {
    id: string;
    text: string;
}

export interface QuestionData {
    id: string | number;
    text: string;
    type: QuestionType;
    options: Option[];
    points: number;
    required: boolean;
}

interface QuestionCardProps {
    question: QuestionData;
    index: number;
    onChange: (id: string | number, updates: Partial<QuestionData>) => void;
    onDelete: (id: string | number) => void;
}

const QuestionCard: FC<QuestionCardProps> = ({ question, index, onChange, onDelete }) => {
    const update = (field: keyof QuestionData, value: any) => {
        onChange(question.id, { [field]: value });
    };

    const handleOptionChange = (optId: string, val: string) => {
        const newOpts = question.options.map(o => o.id === optId ? { ...o, text: val } : o);
        update("options", newOpts);
    };

    const addOption = () => {
        const newOpt: Option = { id: crypto.randomUUID(), text: `Option ${question.options.length + 1}` };
        update("options", [...question.options, newOpt]);
    };

    const removeOption = (optId: string) => {
        update("options", question.options.filter(o => o.id !== optId));
    };

    return (
        <div className="bg-second rounded-2xl border-l-4 border-l-clime border-y border-r border-clime/20 p-6 shadow-lg relative animate-fade-in">
            <div className="text-xs text-clime/50 font-mono mb-2 uppercase tracking-widest">Question {index + 1}</div>

            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <input
                    type="text"
                    value={question.text}
                    onChange={(e) => update("text", e.target.value)}
                    placeholder="Untitled Question"
                    className="flex-1 bg-transparent text-xl font-bold placeholder-gray-500 border-b-2 border-transparent focus:border-clime focus:outline-none transition-colors py-2"
                />

                <select
                    value={question.type}
                    onChange={(e) => update("type", e.target.value as QuestionType)}
                    className="select-none w-full md:w-48 bg-main border border-clime/30 rounded-lg py-3 px-4 focus:outline-none focus:border-clime"
                >
                    <option value="single">Single Choice</option>
                    <option value="multiple">Multiple Choice</option>
                    <option value="dropdown">Dropdown</option>
                    <option value="text">Short Text</option>
                    <option value="long_text">Long Text</option>
                </select>
            </div>

            <div className="flex flex-col gap-3 mb-6">
                {/* FIX: Removed Fragment wrap and replaced with div to resolve React "key" warning */}
                {(question.type === "single" || question.type === "multiple" || question.type === "dropdown") && (
                    <div className="space-y-3">
                        {question.options.map((opt) => (
                            <div key={opt.id} className="flex items-center gap-3 group">
                                <div className={`w-5 h-5 rounded-${question.type === 'multiple' ? 'sm' : 'full'} border-2 border-gray-600`}></div>
                                <input
                                    type="text"
                                    value={opt.text}
                                    onChange={(e) => handleOptionChange(opt.id, e.target.value)}
                                    className="flex-1 bg-transparent border-b border-transparent focus:border-clime/50 focus:outline-none py-1"
                                />
                                <button onClick={() => removeOption(opt.id)} className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-500">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>
                        ))}
                        <button onClick={addOption} className="select-none text-gray-400 hover:text-clime text-sm font-medium flex items-center gap-1 mt-2">
                            <span className="material-symbols-outlined text-lg">add</span> Add Option
                        </button>
                    </div>
                )}
                {question.type === "text" && <div className="text-gray-500 text-sm italic py-2 border-b border-dashed border-gray-700 w-1/2 select-none">Short text input placeholder</div>}
                {question.type === "long_text" && <div className="text-gray-500 text-sm italic p-4 bg-black/20 rounded-lg border border-dashed border-gray-700 select-none">Paragraph text input placeholder</div>}
            </div>

            <div className="flex items-center justify-end gap-6 border-t border-gray-700 pt-4">
                <button onClick={() => onDelete(question.id)} className="select-none text-gray-400 hover:text-red-400">
                    <span className="material-symbols-outlined">delete</span>
                </button>
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-300 font-mono">POINTS:</span>
                    <input
                        type="number"
                        value={question.points}
                        onChange={(e) => update("points", parseInt(e.target.value) || 0)}
                        className="w-12 bg-main border border-gray-600 rounded px-1 text-center focus:border-clime"
                    />
                </div>
            </div>
        </div>
    );
};

export default QuestionCard;