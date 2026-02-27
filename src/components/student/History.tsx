import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { History as HistoryIcon, CheckCircle, XCircle, Clock, Calendar } from 'lucide-react';
import type { ExamResult } from '../../types/database';

export function History() {
    const { user } = useAuth();
    const [examResults, setExamResults] = useState<ExamResult[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadHistory();
    }, [user]);

    const loadHistory = async () => {
        if (!user) return;

        try {
            const { data } = await supabase
                .from('exam_results')
                .select('*')
                .eq('user_id', user.id)
                .order('exam_date', { ascending: false });

            if (data) setExamResults(data);
        } catch (error) {
            console.error('Error loading history:', error);
        } finally {
            setLoading(false);
        }
    };

    const passedCount = examResults.filter((r) => r.result_status === 'pass').length;
    const failedCount = examResults.filter((r) => r.result_status === 'fail').length;
    const passRate = examResults.length > 0 ? Math.round((passedCount / examResults.length) * 100) : 0;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-6xl space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Exam History</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">View all your exam attempts and results</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                            <HistoryIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{examResults.length}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Total Attempts</p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{passedCount}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Passed</p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                            <XCircle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{passRate}%</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Pass Rate</p>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                            <tr>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                                    Date & Time
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                                    Result
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                                    Score
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                                    Correct
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                                    Wrong
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                                    Duration
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {examResults.map((result) => {
                                const passed = result.result_status === 'pass';
                                const minutes = Math.floor(result.duration_seconds / 60);
                                const seconds = result.duration_seconds % 60;

                                return (
                                    <tr key={result.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm text-gray-900 dark:text-white">
                                                <Calendar className="w-4 h-4 text-gray-400" />
                                                {new Date(result.exam_date).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${passed
                                                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                        : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                    }`}
                                            >
                                                {passed ? (
                                                    <CheckCircle className="w-4 h-4" />
                                                ) : (
                                                    <XCircle className="w-4 h-4" />
                                                )}
                                                {passed ? 'Pass' : 'Fail'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                                            {Math.round((result.score / 20) * 100)}%
                                        </td>
                                        <td className="px-6 py-4 text-sm text-green-600 dark:text-green-400 font-medium">
                                            {result.correct_count}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-red-600 dark:text-red-400 font-medium">
                                            {result.wrong_count}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                <Clock className="w-4 h-4" />
                                                {minutes}m {seconds}s
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {examResults.length === 0 && (
                        <div className="text-center py-12">
                            <HistoryIcon className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                No Exam History
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                                You haven't taken any exams yet
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
