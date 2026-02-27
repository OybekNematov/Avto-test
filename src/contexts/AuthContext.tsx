import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '../types/database';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => Promise<void>;
    updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        try {
            const sessionUser = sessionStorage.getItem('vatanparvar_user');
            if (sessionUser) {
                const userId = JSON.parse(sessionUser).id;
                const { data, error } = await supabase
                    .from('users')
                    .select('*')
                    .eq('id', userId)
                    .maybeSingle();

                if (!error && data && data.is_active) {
                    setUser(data);
                } else {
                    sessionStorage.removeItem('vatanparvar_user');
                }
            }
        } catch (error) {
            console.error('Error checking user:', error);
        } finally {
            setLoading(false);
        }
    };

    const login = async (username: string, password: string) => {
        try {
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/auth-login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                },
                body: JSON.stringify({ username, password }),
            });

            const result = await response.json();

            if (result.success && result.user) {
                if (!result.user.is_active) {
                    return { success: false, error: 'Account is deactivated' };
                }

                setUser(result.user);
                sessionStorage.setItem('vatanparvar_user', JSON.stringify(result.user));

                await supabase
                    .from('users')
                    .update({ last_login: new Date().toISOString() })
                    .eq('id', result.user.id);

                return { success: true };
            }

            return { success: false, error: result.error || 'Login failed' };
        } catch (error) {
            return { success: false, error: 'Network error' };
        }
    };

    const logout = async () => {
        setUser(null);
        sessionStorage.removeItem('vatanparvar_user');
    };

    const updatePassword = async (newPassword: string) => {
        if (!user) return { success: false, error: 'Not authenticated' };

        try {
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/auth-change-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                },
                body: JSON.stringify({ userId: user.id, newPassword }),
            });

            const result = await response.json();

            if (result.success) {
                return { success: true };
            }

            return { success: false, error: result.error || 'Password update failed' };
        } catch (error) {
            return { success: false, error: 'Network error' };
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, updatePassword }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
