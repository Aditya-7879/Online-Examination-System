import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LogOut, Plus, Trash2, BookOpen, Search, User, MoreVertical, LayoutDashboard, FileText, Settings, X, Check, Calculator } from 'lucide-react';

const AdminDashboard = () => {
    const { logout, user } = useAuth();
    const [exams, setExams] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [newExam, setNewExam] = useState({
        title: '',
        description: '',
        durationMinutes: 60,
        questions: []
    });
    const [tempQuestion, setTempQuestion] = useState({
        content: '',
        options: [
            { content: '', isCorrect: true },
            { content: '', isCorrect: false },
            { content: '', isCorrect: false },
            { content: '', isCorrect: false }
        ]
    });

    useEffect(() => {
        fetchExams();
    }, []);

    const fetchExams = async () => {
        try {
            const res = await api.get('/exams');
            setExams(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this exam?")) return;
        try {
            await api.delete(`/exams/${id}`);
            fetchExams();
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateExam = async () => {
        try {
            const examToCreate = {
                ...newExam,
                active: true,
                questions: newExam.questions.length > 0 ? newExam.questions : []
            };

            await api.post('/exams', examToCreate);
            setShowModal(false);
            fetchExams();
            setNewExam({ title: '', description: '', durationMinutes: 60, questions: [] });
        } catch (err) {
            console.error(err);
            alert("Failed to create exam");
        }
    };

    const handleAddQuestionToExam = () => {
        if (!tempQuestion.content) return;
        setNewExam({
            ...newExam,
            questions: [...newExam.questions, { ...tempQuestion }]
        });
        setTempQuestion({
            content: '',
            options: [
                { content: '', isCorrect: true },
                { content: '', isCorrect: false },
                { content: '', isCorrect: false },
                { content: '', isCorrect: false }
            ]
        });
    };

    const updateOption = (index, value) => {
        const newOptions = [...tempQuestion.options];
        newOptions[index].content = value;
        setTempQuestion({ ...tempQuestion, options: newOptions });
    };

    const markOptionCorrect = (index) => {
        const newOptions = tempQuestion.options.map((opt, i) => ({
            ...opt,
            isCorrect: i === index
        }));
        setTempQuestion({ ...tempQuestion, options: newOptions });
    };

    return (
        <div className="min-h-screen bg-gray-50 font-['Inter'] flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3 text-indigo-600">
                        <div className="bg-indigo-100 p-2 rounded-lg">
                            <BookOpen size={24} />
                        </div>
                        <span className="font-bold text-xl tracking-tight">ExamAdmin</span>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    <a href="#" className="flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-600 rounded-xl font-medium">
                        <LayoutDashboard size={20} /> Dashboard
                    </a>
                    <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl font-medium transition-colors">
                        <FileText size={20} /> Reports
                    </a>
                    <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl font-medium transition-colors">
                        <User size={20} /> Students
                    </a>
                    <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl font-medium transition-colors">
                        <Settings size={20} /> Settings
                    </a>
                </nav>

                <div className="p-4 border-t border-gray-100">
                    <button onClick={logout} className="flex items-center gap-3 px-4 py-3 w-full text-red-600 hover:bg-red-50 rounded-xl font-medium transition-colors">
                        <LogOut size={20} /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                <header className="bg-white px-8 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 z-10">
                    <div className="flex items-center gap-4 md:hidden">
                        <BookOpen className="text-indigo-600" />
                    </div>

                    <div className="flex-1 max-w-xl mx-auto hidden md:block">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <input
                                type="text"
                                placeholder="Search exams, students..."
                                className="w-full pl-10 pr-4 py-2 bg-gray-100 border-transparent rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold text-gray-900">{user?.username || 'Admin'}</p>
                                <p className="text-xs text-gray-500">Administrator</p>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold border-2 border-white shadow-sm">
                                {user?.username?.[0]?.toUpperCase() || 'A'}
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-8 overflow-y-auto">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Manage Examinations</h1>
                            <p className="text-gray-500">Create, edit and monitor exams</p>
                        </div>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-200 flex items-center gap-2 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all"
                        >
                            <Plus size={20} /> Create New Exam
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {exams.map(exam => (
                            <div key={exam.id} className="group bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`p-3 rounded-xl ${exam.active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
                                        <BookOpen size={24} />
                                    </div>
                                    <button className="text-gray-400 hover:text-gray-600">
                                        <MoreVertical size={20} />
                                    </button>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2 truncate">{exam.title}</h3>
                                <p className="text-gray-500 text-sm mb-6 line-clamp-2 min-h-[40px]">{exam.description || "No description provided."}</p>

                                <div className="space-y-3 mb-6">
                                    <div className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
                                        <span className="flex items-center gap-2"><Calculator size={16} /> Duration</span>
                                        <span className="font-semibold text-gray-900">{exam.durationMinutes} mins</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
                                        <span className="flex items-center gap-2"><FileText size={16} /> Questions</span>
                                        <span className="font-semibold text-gray-900">{exam.questions?.length || 0}</span>
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-4 border-t border-gray-100">
                                    <button className="flex-1 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(exam.id)}
                                        className="py-2 px-3 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </main>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Create New Assessment</h2>
                                <p className="text-sm text-gray-500">Set up details and questions</p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 bg-gray-100 p-2 rounded-full hover:bg-gray-200 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Exam Title</label>
                                        <input
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                            placeholder="e.g. Finals 2024"
                                            value={newExam.title}
                                            onChange={e => setNewExam({ ...newExam, title: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Duration (Minutes)</label>
                                        <input
                                            type="number"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                            value={newExam.durationMinutes}
                                            onChange={e => setNewExam({ ...newExam, durationMinutes: parseInt(e.target.value) })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                        <textarea
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all h-32 resize-none"
                                            placeholder="Enter exam instructions..."
                                            value={newExam.description}
                                            onChange={e => setNewExam({ ...newExam, description: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                        <Plus className="text-indigo-600" size={18} /> Add Question
                                    </h3>
                                    <div className="space-y-4">
                                        <input
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                            placeholder="Question text?"
                                            value={tempQuestion.content}
                                            onChange={e => setTempQuestion({ ...tempQuestion, content: e.target.value })}
                                        />

                                        <div className="space-y-2">
                                            {tempQuestion.options.map((opt, idx) => (
                                                <div key={idx} className="flex gap-2">
                                                    <button
                                                        onClick={() => markOptionCorrect(idx)}
                                                        className={`p-2 rounded-lg border transition-all ${opt.isCorrect ? 'bg-green-500 text-white border-green-500 shadow-md' : 'bg-white border-gray-300 text-gray-400 hover:border-gray-400'}`}
                                                    >
                                                        <Check size={16} />
                                                    </button>
                                                    <input
                                                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:border-indigo-500 outline-none"
                                                        placeholder={`Option ${idx + 1}`}
                                                        value={opt.content}
                                                        onChange={e => updateOption(idx, e.target.value)}
                                                    />
                                                </div>
                                            ))}
                                        </div>

                                        <button
                                            onClick={handleAddQuestionToExam}
                                            disabled={!tempQuestion.content}
                                            className="w-full py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
                                        >
                                            Save Question to Exam ({newExam.questions.length})
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 sticky bottom-0 z-10">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-6 py-2.5 text-gray-700 font-medium hover:bg-gray-200 rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateExam}
                                className="px-8 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
                            >
                                Publish Exam
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
