-- Seed data for testing
-- This file populates the database with test data
-- Can be used locally and in CI/CD pipelines

-- Create test users (bypassing auth for testing)
-- Note: In local dev, you should create users via the UI or API
-- This is just for seeding purposes

-- Test user credentials:
-- Email: test@notejoe.com
-- Password: testpassword123
-- User ID: 00000000-0000-0000-0000-000000000001

-- Insert test user into auth.users (only works with service role)
-- This will fail in production with RLS enabled, which is good!
DO $$
DECLARE
  test_user_id uuid := '00000000-0000-0000-0000-000000000001';
BEGIN
  -- Check if user already exists
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = test_user_id) THEN
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      created_at,
      updated_at,
      raw_app_meta_data,
      raw_user_meta_data,
      is_super_admin,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      test_user_id,
      'authenticated',
      'authenticated',
      'test@notejoe.com',
      crypt('testpassword123', gen_salt('bf')),
      now(),
      now(),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{}',
      FALSE,
      '',
      '',
      '',
      ''
    );
  END IF;
END $$;

-- Clear existing test data for this user
DELETE FROM public.task_collections WHERE user_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM public.tasks WHERE user_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM public.note_collections WHERE user_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM public.notes WHERE user_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM public.activity_plans WHERE user_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM public.activities WHERE user_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM public.successes WHERE user_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM public.collections WHERE user_id = '00000000-0000-0000-0000-000000000001' AND collection_type = 'user';

-- Note: System collections are auto-created by trigger, so we just need to get them

-- Get system collection IDs
DO $$
DECLARE
  test_user_id uuid := '00000000-0000-0000-0000-000000000001';
  backlog_id uuid;
  sprint_id uuid;
  success_collection_id uuid;
  activity_collection_id uuid;
  project_a_id uuid;
  project_b_id uuid;
  project_c_id uuid;
  project_d_id uuid;
  task1_id uuid;
  task2_id uuid;
  task3_id uuid;
  task4_id uuid;
  task5_id uuid;
  task6_id uuid;
  task7_id uuid;
  task8_id uuid;
  task9_id uuid;
  task10_id uuid;
  task11_id uuid;
  task12_id uuid;
BEGIN
  -- Get or create system collections
  SELECT id INTO backlog_id FROM public.collections
  WHERE user_id = test_user_id AND collection_key = 'backlog';

  SELECT id INTO sprint_id FROM public.collections
  WHERE user_id = test_user_id AND collection_key = 'this_sprint';

  SELECT id INTO success_collection_id FROM public.collections
  WHERE user_id = test_user_id AND collection_key = 'success';

  SELECT id INTO activity_collection_id FROM public.collections
  WHERE user_id = test_user_id AND collection_key = 'activity';

  -- If system collections don't exist, the trigger should have created them
  -- but we'll create them manually if needed
  IF backlog_id IS NULL THEN
    INSERT INTO public.collections (user_id, name, collection_type, collection_key, display_order, color, icon, is_expanded)
    VALUES (test_user_id, 'Backlog', 'system', 'backlog', 0, 'gray', 'inbox', true)
    RETURNING id INTO backlog_id;
  END IF;

  IF sprint_id IS NULL THEN
    INSERT INTO public.collections (user_id, name, collection_type, collection_key, display_order, color, icon, is_expanded)
    VALUES (test_user_id, 'This Sprint', 'system', 'this_sprint', 1, 'blue', 'calendar', true)
    RETURNING id INTO sprint_id;
  END IF;

  IF success_collection_id IS NULL THEN
    INSERT INTO public.collections (user_id, name, collection_type, collection_key, display_order, color, icon, is_expanded)
    VALUES (test_user_id, 'Success', 'system', 'success', 2, 'green', 'trophy', true)
    RETURNING id INTO success_collection_id;
  END IF;

  IF activity_collection_id IS NULL THEN
    INSERT INTO public.collections (user_id, name, collection_type, collection_key, display_order, color, icon, is_expanded)
    VALUES (test_user_id, 'Activity', 'system', 'activity', 3, 'purple', 'activity', true)
    RETURNING id INTO activity_collection_id;
  END IF;

  -- Create user collections
  INSERT INTO public.collections (user_id, name, collection_type, display_order, color, icon, is_expanded)
  VALUES (test_user_id, 'Work Projects', 'user', 10, 'red', 'briefcase', true)
  RETURNING id INTO project_a_id;

  INSERT INTO public.collections (user_id, name, collection_type, display_order, color, icon, is_expanded)
  VALUES (test_user_id, 'Personal', 'user', 11, 'yellow', 'home', true)
  RETURNING id INTO project_b_id;

  INSERT INTO public.collections (user_id, name, collection_type, display_order, color, icon, is_expanded)
  VALUES (test_user_id, 'Learning', 'user', 12, 'purple', 'book', false)
  RETURNING id INTO project_c_id;

  INSERT INTO public.collections (user_id, name, collection_type, display_order, color, icon, is_expanded)
  VALUES (test_user_id, 'Side Projects', 'user', 13, 'green', 'code', true)
  RETURNING id INTO project_d_id;

  -- Create tasks (12 tasks with various edge cases)

  -- Task 1: Typical task with multiple tags
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'Complete user authentication system',
    'Implement login and signup flows with email verification, password reset, and OAuth integration',
    'auth,backend,security,high-priority',
    120,
    'new',
    now() + interval '7 days',
    1
  ) RETURNING id INTO task1_id;

  -- Task 2: Short description, done task
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'Design homepage mockup',
    'Figma mockups',
    'design,frontend,ui',
    180,
    'done',
    now() + interval '5 days',
    2
  ) RETURNING id INTO task2_id;

  -- Task 3: Minimum estimated time (edge case)
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'Fix typo in README',
    'Update documentation typo',
    'documentation,quick-fix',
    5,
    'new',
    now() + interval '1 day',
    3
  ) RETURNING id INTO task3_id;

  -- Task 4: No tags (edge case)
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'Set up CI/CD pipeline',
    'Configure GitHub Actions for automated testing and deployment with Docker containers',
    null,
    90,
    'done',
    now() + interval '3 days',
    4
  ) RETURNING id INTO task4_id;

  -- Task 5: Long description
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'Database migration strategy',
    'Research and implement a comprehensive database migration strategy that supports zero-downtime deployments, includes rollback capabilities, handles data validation, and integrates with our CI/CD pipeline. Need to document the process and create runbooks for the team.',
    'backend,database,infrastructure,planning',
    480,
    'new',
    now() + interval '14 days',
    5
  ) RETURNING id INTO task5_id;

  -- Task 6: Very short title
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'Buy milk',
    'Get 2% milk from grocery store',
    'personal,shopping',
    15,
    'new',
    now() + interval '2 days',
    6
  ) RETURNING id INTO task6_id;

  -- Task 7: Far future deadline
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'Learn Rust programming language',
    'Complete the Rust book and build a small CLI tool',
    'learning,rust,programming',
    1200,
    'new',
    now() + interval '90 days',
    7
  ) RETURNING id INTO task7_id;

  -- Task 8: Past deadline (edge case)
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'Submit tax documents',
    'Gather all receipts and submit to accountant',
    'personal,urgent,overdue',
    60,
    'new',
    now() - interval '3 days',
    8
  ) RETURNING id INTO task8_id;

  -- Task 9: Many tags (edge case)
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'Refactor payment module',
    'Clean up legacy code in payment processing',
    'refactoring,backend,payments,stripe,security,testing,tech-debt,high-priority,sprint-2',
    300,
    'new',
    now() + interval '10 days',
    9
  ) RETURNING id INTO task9_id;

  -- Task 10: Single character tag
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'Update npm packages',
    'Check for security vulnerabilities and update dependencies',
    'maintenance,npm,a',
    45,
    'done',
    now() + interval '4 days',
    10
  ) RETURNING id INTO task10_id;

  -- Task 11: Special characters in description
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'API rate limiting: 100 req/min',
    'Implement rate limiting with Redis. Formula: (requests / time_window) <= 100. Use sliding window algorithm & exponential backoff.',
    'backend,api,redis,performance',
    150,
    'new',
    now() + interval '8 days',
    11
  ) RETURNING id INTO task11_id;

  -- Task 12: Empty description (edge case)
  INSERT INTO public.tasks (id, user_id, title, description, tags, estimated_time, state, deadline, global_order)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'Call dentist',
    null,
    'personal,health',
    10,
    'new',
    now() + interval '1 day',
    12
  ) RETURNING id INTO task12_id;

  -- Add tasks to collections (distribute across all collections)
  INSERT INTO public.task_collections (task_id, collection_id, display_order, user_id, added_at)
  VALUES
    -- Sprint tasks (active work)
    (task1_id, sprint_id, 1, test_user_id, now()),
    (task3_id, sprint_id, 2, test_user_id, now()),
    (task4_id, sprint_id, 3, test_user_id, now()),
    (task9_id, sprint_id, 4, test_user_id, now()),

    -- Backlog tasks
    (task5_id, backlog_id, 1, test_user_id, now()),
    (task7_id, backlog_id, 2, test_user_id, now()),
    (task11_id, backlog_id, 3, test_user_id, now()),

    -- Work Projects collection
    (task1_id, project_a_id, 1, test_user_id, now()),
    (task4_id, project_a_id, 2, test_user_id, now()),
    (task5_id, project_a_id, 3, test_user_id, now()),
    (task9_id, project_a_id, 4, test_user_id, now()),
    (task11_id, project_a_id, 5, test_user_id, now()),

    -- Personal collection
    (task6_id, project_b_id, 1, test_user_id, now()),
    (task8_id, project_b_id, 2, test_user_id, now()),
    (task12_id, project_b_id, 3, test_user_id, now()),

    -- Learning collection
    (task7_id, project_c_id, 1, test_user_id, now()),

    -- Side Projects collection
    (task2_id, project_d_id, 1, test_user_id, now()),
    (task10_id, project_d_id, 2, test_user_id, now());

  -- Add successes
  INSERT INTO public.successes (user_id, title, tags, success_date, display_order)
  VALUES
    (test_user_id, 'Launched MVP successfully', 'milestone,launch', now() - interval '2 days', 1),
    (test_user_id, 'Reached 100 users', 'growth,milestone', now() - interval '5 days', 2),
    (test_user_id, 'Completed security audit', 'security,compliance', now() - interval '10 days', 3);

  -- Add notes
  INSERT INTO public.notes (user_id, content)
  VALUES
    (test_user_id, 'Remember to review the architecture diagrams before the team meeting'),
    (test_user_id, 'Ideas for new features: dark mode, keyboard shortcuts, mobile app');

  -- Add activities
  INSERT INTO public.activities (id, user_id, title, description, location, persons, tags, display_order)
  VALUES
    (gen_random_uuid(), test_user_id, 'Team standup', 'Daily sync with the engineering team', 'Office / Zoom', 'Alice,Bob,Charlie', 'meeting,daily', 1),
    (gen_random_uuid(), test_user_id, 'Coffee with mentor', 'Monthly catchup and career advice', 'Starbucks on Main St', 'John', 'mentorship,coffee', 2),
    (gen_random_uuid(), test_user_id, 'Gym workout', 'Strength training session', 'Local gym', null, 'health,fitness', 3);

  RAISE NOTICE 'Seed data inserted successfully for test user: test@notejoe.com';
END $$;
