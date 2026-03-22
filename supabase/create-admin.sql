-- ============================================================
-- Create Admin User for TOP Cipuyim
-- ============================================================
--
-- HOW TO USE:
-- 1. Go to your Supabase Dashboard → SQL Editor
-- 2. Replace the email and password below with your desired credentials
-- 3. Run this script
-- 4. Log in at /admin/login with the email and password you set
--
-- IMPORTANT: Change the email and password before running!
-- ============================================================

DO $$
DECLARE
  new_user_id UUID;
BEGIN
  -- Check if user already exists
  SELECT id INTO new_user_id FROM auth.users WHERE email = 'admin@topcipuyim.co.il';

  IF new_user_id IS NOT NULL THEN
    -- User exists: just promote to admin
    UPDATE auth.users
    SET raw_app_meta_data = '{"provider": "email", "providers": ["email"], "role": "admin"}'::jsonb,
        updated_at = now()
    WHERE id = new_user_id;

    RAISE NOTICE 'User already exists — promoted to admin.';
  ELSE
    -- Create new user
    new_user_id := gen_random_uuid();

    INSERT INTO auth.users (
      id,
      instance_id,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      role,
      aud,
      created_at,
      updated_at,
      confirmation_token,
      recovery_token,
      email_change,
      email_change_token_new,
      email_change_token_current,
      reauthentication_token,
      phone,
      phone_change,
      phone_change_token
    )
    VALUES (
      new_user_id,
      '00000000-0000-0000-0000-000000000000',
      'admin@topcipuyim.co.il',
      crypt('YourSecurePassword123!', gen_salt('bf')),
      now(),
      '{"provider": "email", "providers": ["email"], "role": "admin"}'::jsonb,
      '{"name": "מנהל"}'::jsonb,
      'authenticated',
      'authenticated',
      now(),
      now(),
      '',  -- confirmation_token (must not be NULL)
      '',  -- recovery_token (must not be NULL)
      '',  -- email_change (must not be NULL)
      '',  -- email_change_token_new (must not be NULL)
      '',  -- email_change_token_current (must not be NULL)
      '',  -- reauthentication_token (must not be NULL)
      '',  -- phone (must not be NULL)
      '',  -- phone_change (must not be NULL)
      ''   -- phone_change_token (must not be NULL)
    );

    -- Create identity record
    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    )
    VALUES (
      gen_random_uuid(),
      new_user_id,
      jsonb_build_object('sub', new_user_id::text, 'email', 'admin@topcipuyim.co.il'),
      'email',
      new_user_id::text,
      now(),
      now(),
      now()
    );

    RAISE NOTICE 'Admin user created successfully.';
  END IF;
END $$;
