import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Timer, CheckCircle, AlertCircle, ChevronRight, HelpCircle } from 'lucide-react';

const ExamPage = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const [exam, setExam] = useState(null);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    useEffect(() => {
        const fetchExam = async () => {
            try {
                const res = await api.get(`/exams/${examId}`);
                setExam(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                alert("Failed to load exam");
                navigate('/student');
            }
        };
        fetchExam();
    }, [examId, navigate]);

    const handleOptionSelect = (questionId, optionId) => {
        setAnswers({ ...answers, [questionId]: optionId });
    };

    async function submitExamInternal() {
        if (!window.confirm("Are you sure you want to finish the exam? This cannot be undone.")) return;
        try {
            await api.post('/results/submit', {
                examId: exam.id,
                answers: answers,
            });
            navigate('/student');
        } catch (err) {
            console.error("Submission error", err);
            alert("Failed to submit exam. " + (err.response?.data?.message || ""));
        }
    }

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
    );

    const currentQuestion = exam.questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === exam.questions.length - 1;
    const progress = ((Object.keys(answers).length) / exam.questions.length) * 100;

    return (
        <div className="min-h-screen bg-gray-50 font-['Inter'] flex flex-col">
            {/* Header */}
            <header className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10 shadow-sm">
                <div className="max-w-4xl mx-auto flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">{exam.title}</h1>
                        <p className="text-xs text-gray-500 mt-1">Question {currentQuestionIndex + 1} of {exam.questions.length}</p>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex flex-col items-end">
                            <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Time Remaining</span>
                            <div className="flex items-center gap-2 text-red-600 font-mono font-bold text-lg bg-red-50 px-3 py-1 rounded-lg">
                                <Timer size={18} />
                                <span>{exam.durationMinutes}:00</span>
                            </div>
                        </div>
                        <button
                            onClick={submitExamInternal}
                            className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
                        >
                            <CheckCircle size={18} /> <span className="hidden sm:inline">Submit</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Progress Bar */}
            <div className="bg-gray-200 h-1.5 w-full">
                <div
                    className="bg-indigo-600 h-1.5 transition-all duration-500 ease-out"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {/* Main Content */}
            <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-8 flex flex-col">
                <div className="flex-1 flex flex-col max-w-3xl mx-auto w-full">
                    {/* Question Card */}
                    <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 flex-1 flex flex-col">
                        <div className="mb-8">
                            <span className="inline-block bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full mb-4">
                                Multiple Choice
                            </span>
                            <h3 className="text-2xl font-bold text-gray-900 leading-relaxed">
                                {currentQuestion.content}
                            </h3>
                        </div>

                        <div className="space-y-4 flex-1">
                            {currentQuestion.options.map((opt, idx) => {
                                const isSelected = answers[currentQuestion.id] === opt.id;
                                return (
                                    <label
                                        key={opt.id}
                                        className={`group relative flex items-center p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${isSelected
                                                ? 'border-indigo-600 bg-indigo-50/50 shadow-md'
                                                : 'border-gray-100 hover:border-indigo-200 hover:bg-gray-50'
                                            }`}
                                    >
                                        <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center mr-4 transition-colors ${isSelected ? 'border-indigo-600' : 'border-gray-300 group-hover:border-indigo-300'
                                            }`}>
                                            {isSelected && <div className="w-3 h-3 bg-indigo-600 rounded-full" />}
                                        </div>
                                        <input
                                            type="radio"
                                            name={`q-${currentQuestion.id}`}
                                            className="hidden"
                                            checked={isSelected}
                                            onChange={() => handleOptionSelect(currentQuestion.id, opt.id)}
                                        />
                                        <div className="flex-1">
                                            <span className={`text-lg transition-colors ${isSelected ? 'font-medium text-indigo-900' : 'text-gray-700'}`}>
                                                {opt.content}
                                            </span>
                                        </div>
                                        <div className="absolute right-4 text-gray-300 font-bold text-6xl opacity-10 pointer-events-none">
                                            {String.fromCharCode(65 + idx)}
                                        </div>
                                    </label>
                                );
                            })}
                        </div>

                        {/* Navigation Footer */}
                        <div className="mt-10 pt-6 border-t border-gray-100 flex justify-between items-center">
                            <button
                                onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                                disabled={currentQuestionIndex === 0}
                                className="px-6 py-2.5 text-gray-500 font-medium hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-gray-500 transition-colors"
                            >
                                Previous
                            </button>

                            <div className="flex gap-1">
                                {exam.questions.map((_, idx) => (
                                    <div
                                        key={idx}
                                        className={`w-2 h-2 rounded-full ${idx === currentQuestionIndex ? 'bg-indigo-600' :
                                                answers[exam.questions[idx].id] ? 'bg-indigo-200' : 'bg-gray-200'
                                            }`}
                                    />
                                ))}
                            </div>

                            <button
                                onClick={() => {
                                    if (isLastQuestion) {
                                        submitExamInternal();
                                    } else {
                                        setCurrentQuestionIndex(prev => Math.min(exam.questions.length - 1, prev + 1));
                                    }
                                }}
                                className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-indigo-600 transition-colors shadow-lg flex items-center gap-2"
                            >
                                {isLastQuestion ? 'Finish Exam' : 'Next Question'}
                                {!isLastQuestion && <ChevronRight size={18} />}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ExamPage;
