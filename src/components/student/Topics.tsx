import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Lock, CheckCircle, BookOpen, ArrowRight } from 'lucide-react';
import type { Topic, UserProgress } from '../../types/database';

interface TopicsProps {
    onStartTopic: (topicId: string) => void;
}

export function Topics({ onStartTopic }: TopicsProps) {
    const { user } = useAuth();
    const [topics, setTopics] = useState<Topic[]>([]);
    const [progress, setProgress] = useState<UserProgress[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTopics();
    }, [user]);

    const loadTopics = async () => {
        if (!user) return;

        try {
            const [topicsRes, progressRes] = await Promise.all([
                supabase.from('topics').select('*').order('order', { ascending: true }),
                supabase.from('user_progress').select('*').eq('user_id', user.id),
            ]);

            if (topicsRes.data) setTopics(topicsRes.data);
            if (progressRes.data) setProgress(progressRes.data);
        } catch (error) {
            console.error('Error loading topics:', error);
        } finally {
            setLoading(false);
        }
    };

    const isTopicUnlocked = (topicIndex: number): boolean => {
        if (topicIndex === 0) return true;
        const previousTopic = topics[topicIndex - 1];
        const previousProgress = progress.find((p) => p.topic_id === previousTopic?.id);
        return previousProgress?.completed || false;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Learning Topics</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Complete each topic with 100% accuracy to unlock the next one
                </p>
            </div>

            <div className="space-y-4">
                {topics.map((topic, index) => {
                    const topicProgress = progress.find((p) => p.topic_id === topic.id);
                    const isUnlocked = isTopicUnlocked(index);
                    const isCompleted = topicProgress?.completed || false;
                    const accuracy = topicProgress
                        ? Math.round((topicProgress.correct_answers / topicProgress.total_questions) * 100)
                        : 0;

                    return (
                        <div
                            key={topic.id}
                            className={`bg-white dark:bg-gray-800 rounded-xl p-6 border-2 transition-all ${isCompleted
                                    ? 'border-green-500 dark:border-green-400'
                                    : isUnlocked
                                        ? 'border-blue-500 dark:border-blue-400'
                                        : 'border-gray-200 dark:border-gray-700 opacity-60'
                                }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div
                                            className={`w-10 h-10 rounded-lg flex items-center justify-center ${isCompleted
                                                    ? 'bg-green-100 dark:bg-green-900/30'
                                                    : isUnlocked
                                                        ? 'bg-blue-100 dark:bg-blue-900/30'
                                                        : 'bg-gray-100 dark:bg-gray-700'
                                                }`}
                                        >
                                            {isCompleted ? (
                                                <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                                            ) : isUnlocked ? (
                                                <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                            ) : (
                                                <Lock className="w-6 h-6 text-gray-400 dark:text-gray-500" />
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                                {topic.title}
                                            </h3>
                                            {topic.description && (
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                                    {topic.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {topicProgress && (
                                        <div className="mt-4 space-y-2">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-gray-600 dark:text-gray-400">Progress</span>
                                                <span className="font-medium text-gray-900 dark:text-white">
                                                    {topicProgress.correct_answers}/{topicProgress.total_questions} correct
                                                    ({accuracy}%)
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
                                            {topicProgress.wrong_answers > 0 && (
                                                <p className="text-sm text-orange-600 dark:text-orange-400">
                                                    {topicProgress.wrong_answers} incorrect answers - Complete with 100% to unlock
                                                    next topic
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="ml-6">
                                    {isUnlocked ? (
                                        <button
                                            onClick={() => onStartTopic(topic.id)}
                                            className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${isCompleted
                                                    ? 'bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white'
                                                    : 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white'
                                                }`}
                                        >
                                            {isCompleted ? 'Review' : 'Start'}
                                            <ArrowRight className="w-5 h-5" />
                                        </button>
                                    ) : (
                                        <div className="px-6 py-3 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-medium flex items-center gap-2">
                                            <Lock className="w-5 h-5" />
                                            Locked
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}

                {topics.length === 0 && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-12 border border-gray-200 dark:border-gray-700 text-center">
                        <BookOpen className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            No Topics Available
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Topics will be added by your administrator
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
