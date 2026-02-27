import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { Login } from './components/Login';
import { Layout } from './components/Layout';
import { Dashboard } from './components/student/Dashboard';
import { Topics } from './components/student/Topics';
import { TopicPractice } from './components/student/TopicPractice';
import { Exam } from './components/student/Exam';
import { History } from './components/student/History';
import { Profile } from './components/student/Profile';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ManageUsers } from './components/admin/ManageUsers';

function AppContent() {
    const { user, loading } = useAuth();
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!user) {
        return <Login />;
    }

    const isAdmin = user.role === 'admin';

    const handleTopicStart = (topicId: string) => {
        setSelectedTopicId(topicId);
        setCurrentPage('topic-practice');
    };

    const handleBackFromPractice = () => {
        setSelectedTopicId(null);
        setCurrentPage('topics');
    };

    const renderPage = () => {
        if (selectedTopicId && currentPage === 'topic-practice') {
            return <TopicPractice topicId={selectedTopicId} onBack={handleBackFromPractice} />;
        }

        if (isAdmin) {
            switch (currentPage) {
                case 'admin-dashboard':
                    return <AdminDashboard />;
                case 'admin-users':
                    return <ManageUsers />;
                case 'admin-topics':
                    return (
                        <div className="text-center py-12">
                            <p className="text-gray-600 dark:text-gray-400 mb-4">Topic management interface</p>
                            <p className="text-sm text-gray-500 dark:text-gray-500">
                                Create topics using the database directly or add UI here
                            </p>
                        </div>
                    );
                case 'admin-questions':
                    return (
                        <div className="text-center py-12">
                            <p className="text-gray-600 dark:text-gray-400 mb-4">Question management interface</p>
                            <p className="text-sm text-gray-500 dark:text-gray-500">
                                Add questions using the database directly or add UI here
                            </p>
                        </div>
                    );
                case 'admin-statistics':
                    return (
                        <div className="text-center py-12">
                            <p className="text-gray-600 dark:text-gray-400 mb-4">Statistics interface</p>
                            <p className="text-sm text-gray-500 dark:text-gray-500">
                                View detailed student progress and exam analytics
                            </p>
                        </div>
                    );
                default:
                    return <AdminDashboard />;
            }
        }

        switch (currentPage) {
            case 'dashboard':
                return <Dashboard />;
            case 'topics':
                return <Topics onStartTopic={handleTopicStart} />;
            case 'exam':
                return <Exam />;
            case 'history':
                return <History />;
            case 'profile':
                return <Profile />;
            default:
                return <Dashboard />;
        }
    };

    return (
        <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
            {renderPage()}
        </Layout>
    );
}

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
