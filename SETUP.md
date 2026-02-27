# Vatanparvar - Driving Test Platform Setup Guide

## Initial Admin Account Setup

To create your first admin account, run this SQL command in the Supabase SQL Editor:

```sql
-- Create initial admin account
-- Username: admin
-- Password: admin123 (CHANGE THIS IMMEDIATELY AFTER FIRST LOGIN)

INSERT INTO users (
  username,
  password_hash,
  first_name,
  last_name,
  category,
  role,
  is_active
) VALUES (
  'admin',
  '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
  'Admin',
  'User',
  'B',
  'admin',
  true
);
```

**IMPORTANT:** After logging in, change the admin password immediately in the profile section.

## Creating Topics

Create 7 topics using this SQL command:

```sql
INSERT INTO topics (title, "order", description) VALUES
  ('Traffic Signs and Signals', 1, 'Learn about road signs, signals, and markings'),
  ('Rules of the Road', 2, 'Understand basic traffic rules and regulations'),
  ('Safe Driving Practices', 3, 'Learn defensive driving techniques'),
  ('Vehicle Control', 4, 'Master vehicle handling and control'),
  ('Road Conditions', 5, 'Adapt to different road and weather conditions'),
  ('Emergency Situations', 6, 'Handle emergencies and breakdowns'),
  ('Road Safety', 7, 'Comprehensive road safety knowledge');
```

## Adding Questions

Add questions for each topic using this format:

```sql
INSERT INTO questions (
  topic_id,
  question_text,
  option_a,
  option_b,
  option_c,
  option_d,
  correct_answer
) VALUES (
  '(topic-id-here)',
  'What does a red traffic light mean?',
  'Stop',
  'Proceed with caution',
  'Speed up',
  'Slow down',
  'A'
);
```

Replace `(topic-id-here)` with the actual topic UUID from the topics table.

## Platform Features

### Student Features:
- View profile and progress
- Practice questions by topic (must achieve 100% to unlock next topic)
- Take real exam (20 random questions, 25 minutes, max 2 mistakes)
- View exam history

### Admin Features:
- Create and manage student accounts
- View platform statistics
- Manage topics and questions (via database)
- Monitor student progress

## Password Management

Students can change their password after logging in from the Profile page.
The admin can reset student passwords by editing the user account.

## Account Activation

The admin controls which accounts are active. Deactivated accounts cannot log in, but their data and history remain saved.
