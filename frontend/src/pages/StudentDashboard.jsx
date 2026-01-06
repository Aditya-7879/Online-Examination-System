import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LogOut, BookOpen, Clock, CheckCircle, BarChart2, Star, PlayCircle, Search, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
    const { logout, user } = useAuth();
    const [exams, setExams] = useState([]);
    const [results, setResults] = useState([]);
    const [activeTab, setActiveTab] = useState('exams');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const examsRes = await api.get('/exams');
                const resultsRes = await api.get('/results/my');
                setExams(examsRes.data);
                setResults(resultsRes.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, []);

    const activeExams = exams.filter(e => e.active);
    const averageScore = results.length > 0
        ? Math.round(results.reduce((acc, curr) => acc + (curr.score / curr.totalQuestions * 100), 0) / results.length)
        : 0;

    return (
        <div className="min-h-screen bg-gray-50 font-['Inter'] flex flex-col">
            {/* Navbar */}
            <nav className="bg-white border-b border-gray-200 sticky top-0 z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex">
                            <div className="flex-shrink-0 flex items-center gap-2">
                                <div className="bg-purple-600 p-1.5 rounded-lg">
                                    <BookOpen className="text-white h-6 w-6" />
                                </div>
                                <span className="font-bold text-xl text-gray-900 tracking-tight">StudentPortal</span>
                            </div>
                            <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
                                <button
                                    onClick={() => setActiveTab('exams')}
                                    className={`${activeTab === 'exams' ? 'border-purple-500 text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'} inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors`}
                                >
                                    Available Exams
                                </button>
                                <button
                                    onClick={() => setActiveTab('results')}
                                    className={`${activeTab === 'results' ? 'border-purple-500 text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'} inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors`}
                                >
                                    My Performance
                                </button>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <p className="text-sm text-gray-600 hidden md:block">Welcome back, <span className="font-semibold text-gray-900">{user?.username}</span></p>
                            <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold border border-purple-200">
                                {user?.username?.[0]?.toUpperCase()}
                            </div>
                            <button onClick={logout} className="ml-2 text-gray-400 hover:text-red-500 transition-colors">
                                <LogOut size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg transform hover:-translate-y-1 transition-transform">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-purple-100 text-sm font-medium mb-1">Total Exams Taken</p>
                                <h3 className="text-3xl font-bold">{results.length}</h3>
                            </div>
                            <div className="bg-white/20 p-2 rounded-lg">
                                <CheckCircle className="text-white" size={24} />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-gray-500 text-sm font-medium mb-1">Average Score</p>
                                <h3 className="text-3xl font-bold text-gray-900">{averageScore}%</h3>
                            </div>
                            <div className="bg-yellow-50 p-2 rounded-lg">
                                <Star className="text-yellow-500" size={24} fill="currentColor" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-gray-500 text-sm font-medium mb-1">Active Exams</p>
                                <h3 className="text-3xl font-bold text-gray-900">{activeExams.length}</h3>
                            </div>
                            <div className="bg-blue-50 p-2 rounded-lg">
                                <Clock className="text-blue-500" size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                {activeTab === 'exams' ? (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <PlayCircle className="text-purple-600" /> Available Determinations
                            </h2>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <input
                                    type="text"
                                    placeholder="Find an exam..."
                                    className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {activeExams.map(exam => (
                                <div key={exam.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group">
                                    <div className="p-6 flex-1">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="bg-purple-50 p-3 rounded-xl group-hover:bg-purple-100 transition-colors">
                                                <BookOpen className="text-purple-600" size={24} />
                                            </div>
                                            <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">Active</span>
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900 mb-2">{exam.title}</h3>
                                        <p className="text-gray-500 text-sm line-clamp-2 mb-4">{exam.description || "No description provided."}</p>

                                        <div className="flex items-center gap-4 text-xs text-gray-500 font-medium">
                                            <span className="flex items-center gap-1"><Clock size={14} /> {exam.durationMinutes} mins</span>
                                            <span className="flex items-center gap-1"><BarChart2 size={14} /> {exam.questions?.length || 0} Qs</span>
                                        </div>
                                    </div>
                                    <div className="p-6 pt-0 mt-auto">
                                        <Link
                                            to={`/exam/${exam.id}`}
                                            className="block w-full text-center py-3 bg-purple-600 text-white rounded-xl font-semibold shadow-lg shadow-purple-200 hover:bg-purple-700 hover:-translate-y-0.5 transition-all duration-200"
                                        >
                                            Start Examination
                                        </Link>
                                    </div>
                                </div>
                            ))}
                            {activeExams.length === 0 && (
                                <div className="col-span-full py-12 text-center bg-white rounded-2xl border border-dashed border-gray-300">
                                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <BookOpen className="text-gray-400" size={32} />
                                    </div>
                                    <h3 className="text-lg font-medium text-gray-900">No exams available</h3>
                                    <p className="text-gray-500">Check back later for new assessments.</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <BarChart2 className="text-purple-600" /> Performance History
                        </h2>

                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="p-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Exam Title</th>
                                        <th className="p-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date Taken</th>
                                        <th className="p-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Score</th>
                                        <th className="p-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {results.map(result => {
                                        const percentage = Math.round((result.score / result.totalQuestions) * 100);
                                        return (
                                            <tr key={result.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="p-6 font-medium text-gray-900">{result.examTitle}</td>
                                                <td className="p-6 text-gray-500">{new Date(result.submissionTime).toLocaleDateString()}</td>
                                                <td className="p-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-full max-w-[100px] h-2 bg-gray-100 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full ${percentage >= 70 ? 'bg-green-500' : percentage >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                                                style={{ width: `${percentage}%` }}
                                                            />
                                                        </div>
                                                        <span className="font-bold text-gray-700">{result.score}/{result.totalQuestions}</span>
                                                    </div>
                                                </td>
                                                <td className="p-6">
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        Completed
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                            {results.length === 0 && (
                                <div className="p-12 text-center">
                                    <p className="text-gray-500">You haven't taken any exams yet.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default StudentDashboard;
