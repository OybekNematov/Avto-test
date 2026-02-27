import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { BookOpen, Award, Clock, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
import type { Topic, UserProgress, ExamResult } from '../../types/database';

export function Dashboard() {
    const { user } = useAuth();
    const [topics, setTopics] = useState<Topic[]>([]);
    const [progress, setProgress] = useState<UserProgress[]>([]);
    const [recentExams, setRecentExams] = useState<ExamResult[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, [user]);

    const loadDashboardData = async () => {
        if (!user) return;

        try {
            const [topicsRes, progressRes, examsRes] = await Promise.all([
                supabase.from('topics').select('*').order('order', { ascending: true }),
                supabase.from('user_progress').select('*').eq('user_id', user.id),
                supabase
                    .from('exam_results')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('exam_date', { ascending: false })
                    .limit(5),
            ]);

            if (topicsRes.data) setTopics(topicsRes.data);
            if (progressRes.data) setProgress(progressRes.data);
            if (examsRes.data) setRecentExams(examsRes.data);
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const completedTopics = progress.filter((p) => p.completed).length;
    const totalTopics = topics.length;
    const passedExams = recentExams.filter((e) => e.result_status === 'pass').length;
    const totalExams = recentExams.length;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Welcome back, {user?.first_name}!
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Track your learning progress and exam results</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {completedTopics}/{totalTopics}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Topics Completed</p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                            <Award className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{passedExams}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Exams Passed</p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                            <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalExams}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Total Attempts</p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0}%
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Overall Progress</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Learning Progress</h2>
                    <div className="space-y-4">
                        {topics.map((topic) => {
                            const topicProgress = progress.find((p) => p.topic_id === topic.id);
                            const isCompleted = topicProgress?.completed || false;
                            const accuracy = topicProgress
                                ? Math.round(
                                    (topicProgress.correct_answers / topicProgress.total_questions) * 100
                                )
                                : 0;

                            return (
                                <div key={topic.id} className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                {topic.title}
                                            </span>
                                            {isCompleted && (
                                                <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                                            )}
                                        </div>
                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                            {topicProgress ? `${accuracy}%` : 'Not started'}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                        <div
                                            className={`h-2 rounded-full transition-all ${isCompleted
                                                    ? 'bg-green-600 dark:bg-green-400'
                                                    : 'bg-blue-600 dark:bg-blue-400'
                                                }`}
                                            style={{ width: `${accuracy}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                        {topics.length === 0 && (
                            <p className="text-gray-600 dark:text-gray-400 text-center py-4">
                                No topics available yet
                            </p>
                        )}
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recent Exam Results</h2>
                    <div className="space-y-3">
                        {recentExams.map((exam) => (
                            <div
                                key={exam.id}
                                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                            >
                                <div className="flex items-center gap-3">
                                    {exam.result_status === 'pass' ? (
                                        <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                                            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                                        </div>
                                    ) : (
                                        <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
                                            <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {exam.result_status === 'pass' ? 'Passed' : 'Failed'}
                                        </p>
                                        <p className="text-xs text-gray-600 dark:text-gray-400">
                                            {new Date(exam.exam_date).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {exam.correct_count}/20
                                    </p>
                                    <p className="text-xs text-gray-600 dark:text-gray-400">
                                        {Math.floor(exam.duration_seconds / 60)}m {exam.duration_seconds % 60}s
                                    </p>
                                </div>
                            </div>
                        ))}
                        {recentExams.length === 0 && (
                            <p className="text-gray-600 dark:text-gray-400 text-center py-4">
                                No exam attempts yet
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
