import { ReactNode, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import {
    Home,
    BookOpen,
    FileText,
    History,
    User,
    LogOut,
    Menu,
    X,
    Moon,
    Sun,
    Settings,
    Users,
    HelpCircle,
} from 'lucide-react';

interface LayoutProps {
    children: ReactNode;
    currentPage: string;
    onNavigate: (page: string) => void;
}

export function Layout({ children, currentPage, onNavigate }: LayoutProps) {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const isAdmin = user?.role === 'admin';

    const studentNavItems = [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'topics', label: 'Learning Topics', icon: BookOpen },
        { id: 'exam', label: 'Real Exam', icon: FileText },
        { id: 'history', label: 'Exam History', icon: History },
        { id: 'profile', label: 'Profile', icon: User },
    ];

    const adminNavItems = [
        { id: 'admin-dashboard', label: 'Dashboard', icon: Home },
        { id: 'admin-users', label: 'Manage Users', icon: Users },
        { id: 'admin-topics', label: 'Manage Topics', icon: BookOpen },
        { id: 'admin-questions', label: 'Manage Questions', icon: HelpCircle },
        { id: 'admin-statistics', label: 'Statistics', icon: FileText },
    ];

    const navItems = isAdmin ? adminNavItems : studentNavItems;

    const handleLogout = async () => {
        await logout();
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
            <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 z-50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 dark:bg-blue-500 rounded-lg flex items-center justify-center">
                        <span className="text-lg font-bold text-white">VP</span>
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-white">Vatanparvar</span>
                </div>
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                    {sidebarOpen ? (
                        <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                    ) : (
                        <Menu className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                    )}
                </button>
            </div>

            {sidebarOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-40"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside
                className={`fixed top-0 left-0 h-full w-72 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-50 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    } lg:translate-x-0`}
            >
                <div className="h-full flex flex-col">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-blue-600 dark:bg-blue-500 rounded-xl flex items-center justify-center">
                                <span className="text-xl font-bold text-white">VP</span>
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Vatanparvar</h1>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Driving Test Platform</p>
                            </div>
                        </div>
                        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                {user?.first_name} {user?.last_name}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                {isAdmin ? 'Administrator' : `Category: ${user?.category}`}
                            </p>
                        </div>
                    </div>

                    <nav className="flex-1 p-4 overflow-y-auto">
                        <ul className="space-y-1">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = currentPage === item.id;
                                return (
                                    <li key={item.id}>
                                        <button
                                            onClick={() => {
                                                onNavigate(item.id);
                                                setSidebarOpen(false);
                                            }}
                                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                                    ? 'bg-blue-600 text-white'
                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                                }`}
                                        >
                                            <Icon className="w-5 h-5" />
                                            <span className="font-medium">{item.label}</span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
                        <button
                            onClick={toggleTheme}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                            <span className="font-medium">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                        </button>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                            <LogOut className="w-5 h-5" />
                            <span className="font-medium">Logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            <main className="lg:ml-72 pt-16 lg:pt-0 min-h-screen">
                <div className="p-6 lg:p-8">{children}</div>
            </main>
        </div>
    );
}
