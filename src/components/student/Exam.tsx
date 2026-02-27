import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import {
    FileText,
    Lock,
    Clock,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Award,
    ArrowLeft,
    ArrowRight,
} from 'lucide-react';
import type { Question, UserProgress } from '../../types/database';

export function Exam() {
    const { user } = useAuth();
    const [examUnlocked, setExamUnlocked] = useState(false);
    const [examStarted, setExamStarted] = useState(false);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [wrongCount, setWrongCount] = useState(0);
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [showResult, setShowResult] = useState(false);
    const [examResult, setExamResult] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [startTime, setStartTime] = useState<Date | null>(null);

    useEffect(() => {
        checkExamUnlock();
    }, [user]);

    useEffect(() => {
        if (examStarted && timeLeft > 0 && !showResult) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else if (timeLeft === 0 && examStarted && !showResult) {
            handleSubmit();
        }
    }, [timeLeft, examStarted, showResult]);

    const checkExamUnlock = async () => {
        if (!user) return;

        try {
            const [topicsRes, progressRes] = await Promise.all([
                supabase.from('topics').select('*'),
                supabase.from('user_progress').select('*').eq('user_id', user.id),
            ]);

            const totalTopics = topicsRes.data?.length || 0;
            const completedTopics = progressRes.data?.filter((p) => p.completed).length || 0;

            setExamUnlocked(totalTopics > 0 && completedTopics === totalTopics);
        } catch (error) {
            console.error('Error checking exam unlock:', error);
        } finally {
            setLoading(false);
        }
    };

    const startExam = async () => {
        try {
            const { data: allQuestions } = await supabase.from('questions').select('*');

            if (allQuestions && allQuestions.length >= 20) {
                const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
                const selected = shuffled.slice(0, 20);
                setQuestions(selected);
                setExamStarted(true);
                setStartTime(new Date());
            }
        } catch (error) {
            console.error('Error starting exam:', error);
        }
    };

    const handleAnswer = (answer: string) => {
        if (showResult) return;

        const previousAnswer = answers[questions[currentIndex].id];
        setSelectedAnswer(answer);

        const isCorrect = answer === questions[currentIndex].correct_answer;
        const wasCorrect = previousAnswer === questions[currentIndex].correct_answer;

        if (!previousAnswer && !isCorrect) {
            const newWrongCount = wrongCount + 1;
            setWrongCount(newWrongCount);

            if (newWrongCount >= 3) {
                setAnswers({ ...answers, [questions[currentIndex].id]: answer });
                setTimeout(() => handleSubmit(true), 500);
                return;
            }
        } else if (previousAnswer && !wasCorrect && isCorrect) {
            setWrongCount(Math.max(0, wrongCount - 1));
        } else if (previousAnswer && wasCorrect && !isCorrect) {
            setWrongCount(wrongCount + 1);
        }
    };

    const handleNext = () => {
        if (selectedAnswer && questions[currentIndex]) {
            setAnswers({ ...answers, [questions[currentIndex].id]: selectedAnswer });
            setSelectedAnswer(null);

            if (currentIndex < questions.length - 1) {
                setCurrentIndex(currentIndex + 1);
                const nextAnswer = answers[questions[currentIndex + 1]?.id];
                if (nextAnswer) setSelectedAnswer(nextAnswer);
            }
        }
    };

    const handlePrevious = () => {
        if (currentIndex > 0) {
            if (selectedAnswer) {
                setAnswers({ ...answers, [questions[currentIndex].id]: selectedAnswer });
            }
            setCurrentIndex(currentIndex - 1);
            setSelectedAnswer(answers[questions[currentIndex - 1].id] || null);
        }
    };

    const handleSubmit = async (autoFail = false) => {
        if (!user || !startTime) return;

        const endTime = new Date();
        const durationSeconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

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

        const wrongAnswers = questions.length - correctCount;
        const passed = !autoFail && wrongAnswers <= 2;

        try {
            const { data: result } = await supabase
                .from('exam_results')
                .insert({
                    user_id: user.id,
                    score: correctCount,
                    correct_count: correctCount,
                    wrong_count: wrongAnswers,
                    result_status: passed ? 'pass' : 'fail',
                    duration_seconds: durationSeconds,
                    wrong_question_ids: wrongQuestionIds,
                })
                .select()
                .single();

            setExamResult(result);
            setShowResult(true);
        } catch (error) {
            console.error('Error saving exam result:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!examUnlocked) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-12 border border-gray-200 dark:border-gray-700 text-center">
                    <div className="w-24 h-24 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Lock className="w-12 h-12 text-orange-600 dark:text-orange-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Exam Locked</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        Complete all 7 topics with 100% accuracy to unlock the real exam mode
                    </p>
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Exam Requirements:</h3>
                        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1 text-left">
                            <li>• 20 random questions from all topics</li>
                            <li>• 25 minutes time limit</li>
                            <li>• Maximum 2 mistakes allowed</li>
                            <li>• 3 mistakes = automatic fail</li>
                        </ul>
                    </div>
                </div>
            </div>
        );
    }

    if (showResult && examResult) {
        const passed = examResult.result_status === 'pass';
        const minutes = Math.floor(examResult.duration_seconds / 60);
        const seconds = examResult.duration_seconds % 60;

        return (
            <div className="max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-200 dark:border-gray-700">
                    <div className="text-center mb-8">
                        <div
                            className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${passed
                                    ? 'bg-green-100 dark:bg-green-900/30'
                                    : 'bg-red-100 dark:bg-red-900/30'
                                }`}
                        >
                            {passed ? (
                                <Award className="w-12 h-12 text-green-600 dark:text-green-400" />
                            ) : (
                                <XCircle className="w-12 h-12 text-red-600 dark:text-red-400" />
                            )}
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                            {passed ? 'Congratulations! You Passed!' : 'Exam Failed'}
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            {passed
                                ? 'You have successfully passed the driving test!'
                                : 'Keep practicing and try again'}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">20</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Total Questions</p>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                {examResult.correct_count}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Correct</p>
                        </div>
                        <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                                {examResult.wrong_count}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Wrong</p>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {minutes}:{seconds.toString().padStart(2, '0')}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Time Used</p>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => {
                                setExamStarted(false);
                                setShowResult(false);
                                setExamResult(null);
                                setCurrentIndex(0);
                                setAnswers({});
                                setWrongCount(0);
                                setTimeLeft(25 * 60);
                                setSelectedAnswer(null);
                            }}
                            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors"
                        >
                            Take Exam Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!examStarted) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-12 border border-gray-200 dark:border-gray-700">
                    <div className="text-center mb-8">
                        <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FileText className="w-12 h-12 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                            Real Exam Simulation
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            You are about to start the real driving test exam
                        </p>
                    </div>

                    <div className="space-y-4 mb-8">
                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Exam Rules:</h3>
                            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                                <li className="flex items-start gap-2">
                                    <CheckCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                                    20 random questions from all topics
                                </li>
                                <li className="flex items-start gap-2">
                                    <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                                    25 minutes time limit
                                </li>
                                <li className="flex items-start gap-2">
                                    <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0" />
                                    Maximum 2 mistakes allowed to pass
                                </li>
                                <li className="flex items-start gap-2">
                                    <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                                    3 mistakes = automatic fail
                                </li>
                            </ul>
                        </div>
                    </div>

                    <button
                        onClick={startExam}
                        className="w-full py-4 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-bold text-lg rounded-lg transition-colors"
                    >
                        Start Exam
                    </button>
                </div>
            </div>
        );
    }

    const currentQuestion = questions[currentIndex];
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    const options = [
        { label: 'A', text: currentQuestion.option_a },
        { label: 'B', text: currentQuestion.option_b },
        { label: 'C', text: currentQuestion.option_c },
        { label: 'D', text: currentQuestion.option_d },
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Question {currentIndex + 1} of 20
                </div>
                <div className="flex items-center gap-4">
                    <div
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold ${wrongCount >= 2
                                ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                : wrongCount >= 1
                                    ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                                    : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            }`}
                    >
                        <AlertTriangle className="w-5 h-5" />
                        {wrongCount} / 2 mistakes
                    </div>
                    <div
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold ${timeLeft < 300
                                ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                            }`}
                    >
                        <Clock className="w-5 h-5" />
                        {minutes}:{seconds.toString().padStart(2, '0')}
                    </div>
                </div>
            </div>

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
                            style={{ width: `${((currentIndex + 1) / 20) * 100}%` }}
                        />
                    </div>
                </div>

                {currentIndex === 19 ? (
                    <button
                        onClick={() => {
                            if (selectedAnswer) {
                                setAnswers({ ...answers, [currentQuestion.id]: selectedAnswer });
                                setTimeout(() => handleSubmit(), 100);
                            }
                        }}
                        disabled={!selectedAnswer}
                        className="px-6 py-3 bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Submit Exam
                    </button>
                ) : (
                    <button
                        onClick={handleNext}
                        disabled={!selectedAnswer}
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        Next
                        <ArrowRight className="w-5 h-5" />
                    </button>
                )}
            </div>
        </div>
    );
}
