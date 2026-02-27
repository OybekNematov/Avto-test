export interface Database {
    public: {
        Tables: {
            users: {
                Row: {
                    id: string;
                    username: string;
                    password_hash: string;
                    first_name: string;
                    last_name: string;
                    date_of_birth: string | null;
                    category: string;
                    phone: string | null;
                    address: string | null;
                    group_name: string | null;
                    role: 'admin' | 'student';
                    is_active: boolean;
                    last_login: string | null;
                    created_at: string;
                    created_by: string | null;
                };
                Insert: {
                    id?: string;
                    username: string;
                    password_hash: string;
                    first_name: string;
                    last_name: string;
                    date_of_birth?: string | null;
                    category?: string;
                    phone?: string | null;
                    address?: string | null;
                    group_name?: string | null;
                    role?: 'admin' | 'student';
                    is_active?: boolean;
                    last_login?: string | null;
                    created_at?: string;
                    created_by?: string | null;
                };
                Update: {
                    id?: string;
                    username?: string;
                    password_hash?: string;
                    first_name?: string;
                    last_name?: string;
                    date_of_birth?: string | null;
                    category?: string;
                    phone?: string | null;
                    address?: string | null;
                    group_name?: string | null;
                    role?: 'admin' | 'student';
                    is_active?: boolean;
                    last_login?: string | null;
                    created_at?: string;
                    created_by?: string | null;
                };
            };
            topics: {
                Row: {
                    id: string;
                    title: string;
                    order: number;
                    description: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    title: string;
                    order: number;
                    description?: string | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    title?: string;
                    order?: number;
                    description?: string | null;
                    created_at?: string;
                };
            };
            questions: {
                Row: {
                    id: string;
                    topic_id: string;
                    question_text: string;
                    image_url: string | null;
                    option_a: string;
                    option_b: string;
                    option_c: string;
                    option_d: string;
                    correct_answer: 'A' | 'B' | 'C' | 'D';
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    topic_id: string;
                    question_text: string;
                    image_url?: string | null;
                    option_a: string;
                    option_b: string;
                    option_c: string;
                    option_d: string;
                    correct_answer: 'A' | 'B' | 'C' | 'D';
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    topic_id?: string;
                    question_text?: string;
                    image_url?: string | null;
                    option_a?: string;
                    option_b?: string;
                    option_c?: string;
                    option_d?: string;
                    correct_answer?: 'A' | 'B' | 'C' | 'D';
                    created_at?: string;
                };
            };
            user_progress: {
                Row: {
                    id: string;
                    user_id: string;
                    topic_id: string;
                    total_questions: number;
                    correct_answers: number;
                    wrong_answers: number;
                    completed: boolean;
                    last_attempt: string;
                    wrong_question_ids: string[];
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    topic_id: string;
                    total_questions?: number;
                    correct_answers?: number;
                    wrong_answers?: number;
                    completed?: boolean;
                    last_attempt?: string;
                    wrong_question_ids?: string[];
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    topic_id?: string;
                    total_questions?: number;
                    correct_answers?: number;
                    wrong_answers?: number;
                    completed?: boolean;
                    last_attempt?: string;
                    wrong_question_ids?: string[];
                };
            };
            exam_results: {
                Row: {
                    id: string;
                    user_id: string;
                    score: number;
                    correct_count: number;
                    wrong_count: number;
                    result_status: 'pass' | 'fail';
                    duration_seconds: number;
                    exam_date: string;
                    wrong_question_ids: string[];
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    score: number;
                    correct_count: number;
                    wrong_count: number;
                    result_status: 'pass' | 'fail';
                    duration_seconds: number;
                    exam_date?: string;
                    wrong_question_ids?: string[];
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    score?: number;
                    correct_count?: number;
                    wrong_count?: number;
                    result_status?: 'pass' | 'fail';
                    duration_seconds?: number;
                    exam_date?: string;
                    wrong_question_ids?: string[];
                };
            };
        };
    };
}

export type User = Database['public']['Tables']['users']['Row'];
export type Topic = Database['public']['Tables']['topics']['Row'];
export type Question = Database['public']['Tables']['questions']['Row'];
export type UserProgress = Database['public']['Tables']['user_progress']['Row'];
export type ExamResult = Database['public']['Tables']['exam_results']['Row'];
