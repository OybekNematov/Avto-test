import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { ArrowLeft, ArrowRight, CheckCircle, XCircle, Award } from 'lucide-react';
import type { Topic, Question, UserProgress } from '../../types/database';

interface TopicPracticeProps {
    topicId: string;
    onBack: () => void;
}

export function TopicPractice({ topicId, onBack }: TopicPracticeProps) {
    const { user } = useAuth();
    const [topic, setTopic] = useState<Topic | null>(null);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [showResult, setShowResult] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTopicData();
    }, [topicId]);

    const loadTopicData = async () => {
        try {
            const [topicRes, questionsRes] = await Promise.all([
                supabase.from('topics').select('*').eq('id', topicId).single(),
                supabase.from('questions').select('*').eq('topic_id', topicId),
            ]);

            if (topicRes.data) setTopic(topicRes.data);
            if (questionsRes.data) setQuestions(questionsRes.data);
        } catch (error) {
            console.error('Error loading topic:', error);
        } finally {
            setLoading(false);
        }
    };

    const currentQuestion = questions[currentIndex];
    const totalQuestions = questions.length;
    const answeredCount = Object.keys(answers).length;

    const handleAnswer = (answer: string) => {
        setSelectedAnswer(answer);
    };

    const handleNext = () => {
        if (selectedAnswer && currentQuestion) {
            setAnswers({ ...answers, [currentQuestion.id]: selectedAnswer });
            setSelectedAnswer(null);

            if (currentIndex < totalQuestions - 1) {
                setCurrentIndex(currentIndex + 1);
            } else {
                submitAnswers();
            }
        }
    };

    const handlePrevious = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
            setSelectedAnswer(answers[questions[currentIndex - 1].id] || null);
        }
    };

    const submitAnswers = async () => {
        if (!user || !topic) return;

        let correctCount = 0;
        const wrongQuestionIds: string[] = [];

        questions.forEach((q) => {
            const userAnswer = answers[q.id];
            if (userAnswer === q.correct_answer) {
                correctCount++;
            } else {
                wrongQuestionIds.push(q.id);
            }
        });

        const wrongCount = totalQuestions - correctCount;
        const completed = wrongCount === 0;

        try {
            const { data: existingProgress } = await supabase
                .from('user_progress')
                .select('*')
                .eq('user_id', user.id)
                .eq('topic_id', topicId)
                .maybeSingle();

            if (existingProgress) {
                await supabase
                    .from('user_progress')
                    .update({
                        total_questions: totalQuestions,
                        correct_answers: correctCount,
                        wrong_answers: wrongCount,
                        completed,
                        last_attempt: new Date().toISOString(),
                        wrong_question_ids: wrongQuestionIds,
                    })
                    .eq('id', existingProgress.id);
            } else {
                await supabase.from('user_progress').insert({
                    user_id: user.id,
                    topic_id: topicId,
                    total_questions: totalQuestions,
                    correct_answers: correctCount,
                    wrong_answers: wrongCount,
                    completed,
                    last_attempt: new Date().toISOString(),
                    wrong_question_ids: wrongQuestionIds,
                });
            }

            setShowResult(true);
        } catch (error) {
            console.error('Error saving progress:', error);
        }
    };

    const getResult = () => {
        let correctCount = 0;
        const wrongQuestions: Question[] = [];

        questions.forEach((q) => {
            const userAnswer = answers[q.id];
            if (userAnswer === q.correct_answer) {
                correctCount++;
            } else {
                wrongQuestions.push(q);
            }
        });

        return { correctCount, wrongCount: totalQuestions - correctCount, wrongQuestions };
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (showResult) {
        const { correctCount, wrongCount, wrongQuestions } = getResult();
        const passed = wrongCount === 0;

        return (
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-200 dark:border-gray-700">
                    <div className="text-center mb-8">
                        <div
                            className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${passed
                                    ? 'bg-green-100 dark:bg-green-900/30'
                                    : 'bg-orange-100 dark:bg-orange-900/30'
                                }`}
                        >
                            {passed ? (
                                <Award className="w-12 h-12 text-green-600 dark:text-green-400" />
                            ) : (
                                <XCircle className="w-12 h-12 text-orange-600 dark:text-orange-400" />
                            )}
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                            {passed ? 'Congratulations!' : 'Keep Practicing!'}
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            {passed
                                ? 'You completed this topic with 100% accuracy!'
                                : 'You need 100% to unlock the next topic'}
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-8">
                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalQuestions}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Total Questions</p>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{correctCount}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Correct</p>
                        </div>
                        <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-red-600 dark:text-red-400">{wrongCount}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Wrong</p>
                        </div>
                    </div>

                    {wrongQuestions.length > 0 && (
                        <div className="space-y-3 mb-6">
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                Questions you got wrong:
                            </h3>
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {wrongQuestions.map((q, idx) => (
                                    <div
                                        key={q.id}
                                        className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800"
                                    >
                                        <p className="text-sm text-gray-900 dark:text-white">
                                            <span className="font-medium">Q{idx + 1}:</span> {q.question_text}
                                        </p>
                                        <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                                            Your answer: {answers[q.id]} | Correct: {q.correct_answer}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <button
                        onClick={onBack}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors"
                    >
                        Back to Topics
                    </button>
                </div>
            </div>
        );
    }

    if (!currentQuestion) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400">No questions available for this topic</p>
                <button
                    onClick={onBack}
                    className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                    Back to Topics
                </button>
            </div>
        );
    }

    const options = [
        { label: 'A', text: currentQuestion.option_a },
        { label: 'B', text: currentQuestion.option_b },
        { label: 'C', text: currentQuestion.option_c },
        { label: 'D', text: currentQuestion.option_d },
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Back to Topics
                </button>
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Question {currentIndex + 1} of {totalQuestions}
                </div>
            </div>

            {topic && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">{topic.title}</h2>
                </div>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-200 dark:border-gray-700">
                {currentQuestion.image_url && (
                    <img
                        src={currentQuestion.image_url}
                        alt="Question"
                        className="w-full max-h-64 object-contain rounded-lg mb-6"
                    />
                )}

                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                    {currentQuestion.question_text}
                </h3>

                <div className="space-y-3">
                    {options.map((option) => (
                        <button
                            key={option.label}
                            onClick={() => handleAnswer(option.label)}
                            className={`w-full p-4 rounded-lg border-2 text-left transition-all ${selectedAnswer === option.label
                                    ? 'border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold flex-shrink-0 ${selectedAnswer === option.label
                                            ? 'bg-blue-600 dark:bg-blue-500 text-white'
                                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                        }`}
                                >
                                    {option.label}
                                </div>
                                <span className="text-gray-900 dark:text-white">{option.text}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex items-center justify-between">
                <button
                    onClick={handlePrevious}
                    disabled={currentIndex === 0}
                    className="px-6 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Previous
                </button>

                <div className="w-full max-w-xs mx-4">
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                            className="bg-blue-600 dark:bg-blue-400 h-2 rounded-full transition-all"
                            style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
                        />
                    </div>
                </div>

                <button
                    onClick={handleNext}
                    disabled={!selectedAnswer}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    {currentIndex === totalQuestions - 1 ? 'Submit' : 'Next'}
                    <ArrowRight className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
