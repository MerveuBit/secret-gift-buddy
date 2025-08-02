-- Create a function to create admin user
CREATE OR REPLACE FUNCTION create_admin_user(
  admin_email TEXT,
  admin_password TEXT,
  admin_name TEXT DEFAULT 'Administrateur'
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_id UUID;
BEGIN
  -- Insert user into auth.users (this is a simplified version)
  -- In production, you should use Supabase Auth API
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
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    admin_email,
    crypt(admin_password, gen_salt('bf')),
    now(),
    now(),
    now(),
    '{"provider": "email", "providers": ["email"]}',
    jsonb_build_object('full_name', admin_name),
    false,
    '',
    '',
    '',
    ''
  )
  RETURNING id INTO user_id;

  -- Create profile with admin role
  INSERT INTO public.profiles (user_id, email, full_name, role)
  VALUES (user_id, admin_email, admin_name, 'admin');

  RETURN 'Admin user created successfully with ID: ' || user_id::text;
EXCEPTION
  WHEN unique_violation THEN
    -- Update existing user to admin
    UPDATE public.profiles 
    SET role = 'admin' 
    WHERE email = admin_email;
    RETURN 'User ' || admin_email || ' updated to admin role';
  WHEN OTHERS THEN
    RETURN 'Error creating admin user: ' || SQLERRM;
END;
$$;

-- Create default admin user (you should change these credentials)
-- SELECT create_admin_user('admin@ami-inconnu.fr', 'admin123', 'Administrateur Principal');

-- Alternative: Update existing user to admin (safer approach)
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'your-email@example.com';