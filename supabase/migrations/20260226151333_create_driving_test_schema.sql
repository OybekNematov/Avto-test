/*
  # Driving Test Platform Schema
  
  ## Overview
  Complete database schema for Vatanparvar driving test preparation platform.
  Designed for 200-250 users with admin-controlled access.
  
  ## New Tables
  
  ### 1. users
  - `id` (uuid, primary key) - Unique user identifier
  - `username` (text, unique) - Login username
  - `password_hash` (text) - Bcrypt hashed password
  - `first_name` (text) - User's first name
  - `last_name` (text) - User's last name
  - `date_of_birth` (date) - Date of birth
  - `category` (text) - Driving category (B, C, BC)
  - `phone` (text) - Phone number
  - `address` (text) - Physical address
  - `group_name` (text) - Group identifier
  - `role` (text) - User role (admin, student)
  - `is_active` (boolean) - Account active status
  - `last_login` (timestamptz) - Last login timestamp
  - `created_at` (timestamptz) - Account creation date
  - `created_by` (uuid) - Admin who created the account
  
  ### 2. topics
  - `id` (uuid, primary key) - Topic identifier
  - `title` (text) - Topic name
  - `order` (integer) - Display order (1-7)
  - `description` (text) - Topic description
  - `created_at` (timestamptz) - Creation timestamp
  
  ### 3. questions
  - `id` (uuid, primary key) - Question identifier
  - `topic_id` (uuid, foreign key) - Associated topic
  - `question_text` (text) - The question content
  - `image_url` (text, nullable) - Optional question image
  - `option_a` (text) - Answer option A
  - `option_b` (text) - Answer option B
  - `option_c` (text) - Answer option C
  - `option_d` (text) - Answer option D
  - `correct_answer` (text) - Correct option (A, B, C, or D)
  - `created_at` (timestamptz) - Creation timestamp
  
  ### 4. user_progress
  - `id` (uuid, primary key) - Progress record identifier
  - `user_id` (uuid, foreign key) - Student identifier
  - `topic_id` (uuid, foreign key) - Topic identifier
  - `total_questions` (integer) - Total questions in topic
  - `correct_answers` (integer) - Number of correct answers
  - `wrong_answers` (integer) - Number of wrong answers
  - `completed` (boolean) - 100% completion status
  - `last_attempt` (timestamptz) - Last practice timestamp
  - `wrong_question_ids` (text[]) - Array of incorrectly answered question IDs
  
  ### 5. exam_results
  - `id` (uuid, primary key) - Exam result identifier
  - `user_id` (uuid, foreign key) - Student identifier
  - `score` (integer) - Total correct answers
  - `correct_count` (integer) - Number of correct answers
  - `wrong_count` (integer) - Number of wrong answers
  - `result_status` (text) - Pass/Fail status
  - `duration_seconds` (integer) - Time spent in seconds
  - `exam_date` (timestamptz) - Exam completion timestamp
  - `wrong_question_ids` (text[]) - Array of incorrectly answered question IDs
  
  ## Security
  
  - RLS enabled on all tables
  - Students can only view/update their own data
  - Admins have full access to all data
  - Password changes require authentication
  - Exam results are immutable after creation
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  date_of_birth date,
  category text NOT NULL DEFAULT 'B',
  phone text,
  address text,
  group_name text,
  role text NOT NULL DEFAULT 'student',
  is_active boolean DEFAULT true,
  last_login timestamptz,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES users(id)
);

-- Create topics table
CREATE TABLE IF NOT EXISTS topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  "order" integer NOT NULL UNIQUE,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id uuid NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  question_text text NOT NULL,
  image_url text,
  option_a text NOT NULL,
  option_b text NOT NULL,
  option_c text NOT NULL,
  option_d text NOT NULL,
  correct_answer text NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
  created_at timestamptz DEFAULT now()
);

-- Create user_progress table
CREATE TABLE IF NOT EXISTS user_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id uuid NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  total_questions integer DEFAULT 0,
  correct_answers integer DEFAULT 0,
  wrong_answers integer DEFAULT 0,
  completed boolean DEFAULT false,
  last_attempt timestamptz DEFAULT now(),
  wrong_question_ids text[] DEFAULT '{}',
  UNIQUE(user_id, topic_id)
);

-- Create exam_results table
CREATE TABLE IF NOT EXISTS exam_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score integer NOT NULL,
  correct_count integer NOT NULL,
  wrong_count integer NOT NULL,
  result_status text NOT NULL CHECK (result_status IN ('pass', 'fail')),
  duration_seconds integer NOT NULL,
  exam_date timestamptz DEFAULT now(),
  wrong_question_ids text[] DEFAULT '{}'
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_questions_topic_id ON questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_topic_id ON user_progress(topic_id);
CREATE INDEX IF NOT EXISTS idx_exam_results_user_id ON exam_results(user_id);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_results ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Admins can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Students can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can insert users"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Admins can update all users"
  ON users FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Students can update own password"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for topics table
CREATE POLICY "Authenticated users can view topics"
  ON topics FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage topics"
  ON topics FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

-- RLS Policies for questions table
CREATE POLICY "Authenticated users can view questions"
  ON questions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage questions"
  ON questions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

-- RLS Policies for user_progress table
CREATE POLICY "Students can view own progress"
  ON user_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all progress"
  ON user_progress FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Students can update own progress"
  ON user_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Students can modify own progress"
  ON user_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for exam_results table
CREATE POLICY "Students can view own exam results"
  ON exam_results FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all exam results"
  ON exam_results FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Students can insert own exam results"
  ON exam_results FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
