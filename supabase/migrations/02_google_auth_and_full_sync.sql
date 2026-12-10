-- ====================================================================
-- PIXEL CAFÉ — Migration 02: Google Auth, 2-Login Allowlist & Full Sync
-- Run after 01_initial_schema.sql in your Supabase SQL Editor
-- ====================================================================

-- 1. Extend profiles with Google email, avatar, and initial goal
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS avatar_url TEXT,
  ADD COLUMN IF NOT EXISTS initial_goal JSONB DEFAULT '{}'::jsonb;

-- 2. Extend cats & habits with habit-driven customisation metadata
ALTER TABLE public.cats
  ADD COLUMN IF NOT EXISTS habit_affinity TEXT DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS goal_motto TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS unlocked_traits JSONB DEFAULT '[]'::jsonb;

ALTER TABLE public.habits
  ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'health';

ALTER TABLE public.habit_completions
  DROP CONSTRAINT IF EXISTS habit_completions_habit_id_completed_date_key;
ALTER TABLE public.habit_completions
  ADD CONSTRAINT habit_completions_habit_user_date_key UNIQUE (habit_id, user_id, completed_date);

-- 3. Strict 2-Email Allowlist table (optional server-side mirror of .env allowlist)
CREATE TABLE IF NOT EXISTS public.allowed_emails (
    email TEXT PRIMARY KEY,
    display_label TEXT,
    added_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.allowed_emails ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allowed emails readable by authenticated users" ON public.allowed_emails;
CREATE POLICY "Allowed emails readable by authenticated users" ON public.allowed_emails
    FOR SELECT TO authenticated USING (true);

-- Allow anonymous/authenticated catalog browsing for login preview if needed
DROP POLICY IF EXISTS "Catalog items readable by all" ON public.catalog_items;
CREATE POLICY "Catalog items readable by all" ON public.catalog_items
    FOR SELECT USING (true);

-- 4. Enforce strict 2-user limit on profiles & space_members
CREATE OR REPLACE FUNCTION public.enforce_max_two_users()
RETURNS TRIGGER AS $$
DECLARE
    v_user_count INT;
    v_allowlist_count INT;
    v_email TEXT;
BEGIN
    v_email := LOWER(TRIM(COALESCE(NEW.email, '')));

    SELECT COUNT(*) INTO v_allowlist_count FROM public.allowed_emails;
    IF v_allowlist_count > 0 THEN
        IF NOT EXISTS (
            SELECT 1 FROM public.allowed_emails WHERE LOWER(TRIM(email)) = v_email
        ) THEN
            RAISE EXCEPTION 'Access restricted: this Pixel Café only allows its 2 verified Google accounts.';
        END IF;
    END IF;

    SELECT COUNT(*) INTO v_user_count FROM public.profiles WHERE id <> NEW.id;
    IF v_user_count >= 2 THEN
        RAISE EXCEPTION 'This Pixel Café already has its maximum of 2 users.';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_enforce_max_two_users ON public.profiles;
CREATE TRIGGER trg_enforce_max_two_users
    BEFORE INSERT ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_max_two_users();

CREATE OR REPLACE FUNCTION public.enforce_space_two_member_cap()
RETURNS TRIGGER AS $$
DECLARE
    v_member_count INT;
BEGIN
    SELECT COUNT(*) INTO v_member_count
    FROM public.space_members
    WHERE space_id = NEW.space_id AND user_id <> NEW.user_id;

    IF v_member_count >= 2 THEN
        RAISE EXCEPTION 'This Pixel Café space is full (maximum 2 members allowed).';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_enforce_space_two_member_cap ON public.space_members;
CREATE TRIGGER trg_enforce_space_two_member_cap
    BEFORE INSERT ON public.space_members
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_space_two_member_cap();

-- 5. Auto-create profile when a Google user authenticates
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
DECLARE
    v_name TEXT;
    v_avatar TEXT;
BEGIN
    v_name := COALESCE(
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'name',
        SPLIT_PART(COALESCE(NEW.email, 'Guest'), '@', 1)
    );
    v_avatar := COALESCE(
        NEW.raw_user_meta_data->>'avatar_url',
        NEW.raw_user_meta_data->>'picture'
    );

    INSERT INTO public.profiles (id, display_name, email, avatar_url)
    VALUES (NEW.id, v_name, LOWER(NEW.email), v_avatar)
    ON CONFLICT (id) DO UPDATE SET
        email = COALESCE(EXCLUDED.email, profiles.email),
        avatar_url = COALESCE(EXCLUDED.avatar_url, profiles.avatar_url),
        updated_at = NOW();

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_auth_user();

-- 6. Additional tables for full backend persistence (no hardcoded/local-only data)

-- Private Health & Wellness Logs (owner only)
CREATE TABLE IF NOT EXISTS public.health_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    log_date DATE NOT NULL DEFAULT CURRENT_DATE,
    water_glasses INT NOT NULL DEFAULT 0,
    sleep_hours NUMERIC NOT NULL DEFAULT 8,
    current_mood TEXT DEFAULT '',
    journal_notes TEXT DEFAULT '',
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, log_date)
);

-- Private Finance Settings (owner only)
CREATE TABLE IF NOT EXISTS public.finance_settings (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    daily_budget NUMERIC NOT NULL DEFAULT 0,
    savings_goal NUMERIC NOT NULL DEFAULT 0,
    savings_current NUMERIC NOT NULL DEFAULT 0,
    no_spend_streak INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Private Finance Transactions (owner only)
CREATE TABLE IF NOT EXISTS public.finance_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    type TEXT NOT NULL DEFAULT 'expense' CHECK (type IN ('expense', 'income', 'savings')),
    category TEXT DEFAULT 'café',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Study Pomodoro Sessions (visible to space members for shared insights, editable by owner)
CREATE TABLE IF NOT EXISTS public.study_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    duration_minutes INT NOT NULL DEFAULT 25,
    completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Personal Books Tracker
CREATE TABLE IF NOT EXISTS public.personal_books (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    author TEXT DEFAULT '',
    rating INT DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
    finished BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shared Bucket List Items
CREATE TABLE IF NOT EXISTS public.personal_bucket_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    done BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shared Event Countdowns
CREATE TABLE IF NOT EXISTS public.personal_countdowns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    target_date DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.health_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personal_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personal_bucket_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personal_countdowns ENABLE ROW LEVEL SECURITY;

-- Policies
DROP POLICY IF EXISTS "Health logs strictly private" ON public.health_logs;
CREATE POLICY "Health logs strictly private" ON public.health_logs
    FOR ALL USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Finance settings strictly private" ON public.finance_settings;
CREATE POLICY "Finance settings strictly private" ON public.finance_settings
    FOR ALL USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Finance transactions strictly private" ON public.finance_transactions;
CREATE POLICY "Finance transactions strictly private" ON public.finance_transactions
    FOR ALL USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Study sessions readable by space members" ON public.study_sessions;
CREATE POLICY "Study sessions readable by space members" ON public.study_sessions
    FOR SELECT USING (user_id = auth.uid() OR public.is_space_member(space_id));
DROP POLICY IF EXISTS "Study sessions write by owner" ON public.study_sessions;
CREATE POLICY "Study sessions write by owner" ON public.study_sessions
    FOR ALL USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Books readable by space members" ON public.personal_books;
CREATE POLICY "Books readable by space members" ON public.personal_books
    FOR SELECT USING (user_id = auth.uid() OR public.is_space_member(space_id));
DROP POLICY IF EXISTS "Books write by owner" ON public.personal_books;
CREATE POLICY "Books write by owner" ON public.personal_books
    FOR ALL USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Bucket items shared in space" ON public.personal_bucket_items;
CREATE POLICY "Bucket items shared in space" ON public.personal_bucket_items
    FOR ALL USING (public.is_space_member(space_id));

DROP POLICY IF EXISTS "Countdowns shared in space" ON public.personal_countdowns;
CREATE POLICY "Countdowns shared in space" ON public.personal_countdowns
    FOR ALL USING (public.is_space_member(space_id));

-- Update space policies so space owners/members can update space name
DROP POLICY IF EXISTS "Spaces editable by members" ON public.spaces;
CREATE POLICY "Spaces editable by members" ON public.spaces
    FOR UPDATE USING (public.is_space_member(id));

-- Allow habit_completions read for shared habits by space members (for insights & partner progress)
DROP POLICY IF EXISTS "Habit completions access" ON public.habit_completions;
CREATE POLICY "Habit completions read access" ON public.habit_completions
    FOR SELECT USING (
        user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.habits h
            WHERE h.id = habit_completions.habit_id
              AND h.visibility = 'shared'
              AND public.is_space_member(h.space_id)
        )
    );
CREATE POLICY "Habit completions write access" ON public.habit_completions
    FOR ALL USING (user_id = auth.uid());

-- Allow unlocking achievements via app
DROP POLICY IF EXISTS "Achievements readable by space" ON public.user_achievements;
CREATE POLICY "Achievements readable by space" ON public.user_achievements
    FOR SELECT USING (user_id = auth.uid() OR public.is_space_member(space_id));

-- 7. Atomic Onboarding & Café Bootstrap RPC
CREATE OR REPLACE FUNCTION public.bootstrap_user_cafe(
    p_display_name TEXT,
    p_space_name TEXT DEFAULT 'Our Cozy Pixel Café',
    p_invite_code TEXT DEFAULT NULL,
    p_cat_name TEXT DEFAULT 'Mochi',
    p_initial_goal JSONB DEFAULT '{}'::jsonb,
    p_cat_config JSONB DEFAULT '{}'::jsonb,
    p_starter_habit JSONB DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_email TEXT;
    v_space_id UUID;
    v_final_invite TEXT;
    v_role TEXT := 'member';
    v_cat_id UUID;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    SELECT email INTO v_email FROM auth.users WHERE id = v_user_id;

    -- Upsert profile
    INSERT INTO public.profiles (id, display_name, email, initial_goal)
    VALUES (v_user_id, COALESCE(NULLIF(TRIM(p_display_name), ''), 'Friend'), LOWER(v_email), COALESCE(p_initial_goal, '{}'::jsonb))
    ON CONFLICT (id) DO UPDATE SET
        display_name = COALESCE(NULLIF(TRIM(p_display_name), ''), profiles.display_name),
        initial_goal = COALESCE(p_initial_goal, profiles.initial_goal),
        updated_at = NOW();

    -- Check if user already belongs to a space
    SELECT space_id INTO v_space_id
    FROM public.space_members
    WHERE user_id = v_user_id
    LIMIT 1;

    IF v_space_id IS NULL THEN
        IF p_invite_code IS NOT NULL AND TRIM(p_invite_code) <> '' THEN
            SELECT id INTO v_space_id
            FROM public.spaces
            WHERE UPPER(TRIM(invite_code)) = UPPER(TRIM(p_invite_code));

            IF v_space_id IS NULL THEN
                RAISE EXCEPTION 'Invalid invite code';
            END IF;
        ELSE
            -- Join existing single-member space if one already exists in this 2-user app, otherwise create new
            SELECT s.id INTO v_space_id
            FROM public.spaces s
            WHERE (SELECT COUNT(*) FROM public.space_members sm WHERE sm.space_id = s.id) < 2
            ORDER BY s.created_at ASC
            LIMIT 1;

            IF v_space_id IS NULL THEN
                v_final_invite := 'CAFE-' || UPPER(SUBSTRING(REPLACE(uuid_generate_v4()::text, '-', ''), 1, 6));
                INSERT INTO public.spaces (name, invite_code, owner_id)
                VALUES (COALESCE(NULLIF(TRIM(p_space_name), ''), 'Our Cozy Pixel Café'), v_final_invite, v_user_id)
                RETURNING id INTO v_space_id;
                v_role := 'owner';
            END IF;
        END IF;

        INSERT INTO public.space_members (space_id, user_id, role)
        VALUES (v_space_id, v_user_id, v_role)
        ON CONFLICT (space_id, user_id) DO NOTHING;
    END IF;

    -- Ensure room layout exists
    INSERT INTO public.room_layouts (space_id)
    VALUES (v_space_id)
    ON CONFLICT (space_id) DO NOTHING;

    -- Ensure starter wallet exists (0 initial fake points; user earns through real habits!)
    INSERT INTO public.paw_wallets (user_id, space_id, balance, total_earned)
    VALUES (v_user_id, v_space_id, 50, 50)
    ON CONFLICT (user_id, space_id) DO NOTHING;

    -- Grant starter items (cost_paws = 0 or is_starter = true)
    INSERT INTO public.user_inventory (user_id, space_id, catalog_item_id)
    SELECT v_user_id, v_space_id, id
    FROM public.catalog_items
    WHERE is_starter = TRUE OR cost_paws = 0
    ON CONFLICT (user_id, catalog_item_id) DO NOTHING;

    -- Create or update user's cat
    INSERT INTO public.cats (
        space_id, user_id, name, personality, fur_preset, fur_color, fur_pattern,
        eye_color, ear_style, tail_style, expression, equipped_outfit,
        habit_affinity, goal_motto
    )
    VALUES (
        v_space_id,
        v_user_id,
        COALESCE(NULLIF(TRIM(p_cat_name), ''), 'Mochi'),
        COALESCE(p_cat_config->>'personality', 'Ready to grow with daily habits!'),
        COALESCE(p_cat_config->>'furPreset', 'cream_puff'),
        COALESCE(p_cat_config->>'furColor', '#F9E2AF'),
        COALESCE(p_cat_config->>'furPattern', 'tabby'),
        COALESCE(p_cat_config->>'eyeColor', '#8DA885'),
        COALESCE(p_cat_config->>'earStyle', 'pointed'),
        COALESCE(p_cat_config->>'tailStyle', 'fluffy'),
        COALESCE(p_cat_config->>'expression', 'happy'),
        COALESCE(p_cat_config->'equipped', '{"clothing":"cafe_apron","headwear":"strawberry_beret","accessory":"bell_collar"}'::jsonb),
        COALESCE(p_initial_goal->>'category', 'health'),
        COALESCE(p_initial_goal->>'title', '')
    )
    ON CONFLICT (space_id, user_id) DO UPDATE SET
        name = EXCLUDED.name,
        personality = EXCLUDED.personality,
        fur_preset = EXCLUDED.fur_preset,
        fur_color = EXCLUDED.fur_color,
        fur_pattern = EXCLUDED.fur_pattern,
        eye_color = EXCLUDED.eye_color,
        ear_style = EXCLUDED.ear_style,
        tail_style = EXCLUDED.tail_style,
        expression = EXCLUDED.expression,
        equipped_outfit = EXCLUDED.equipped_outfit,
        habit_affinity = EXCLUDED.habit_affinity,
        goal_motto = EXCLUDED.goal_motto,
        updated_at = NOW()
    RETURNING id INTO v_cat_id;

    -- Create user's initial habit from their initial goal if provided
    IF p_starter_habit IS NOT NULL AND (p_starter_habit->>'title') IS NOT NULL AND TRIM(p_starter_habit->>'title') <> '' THEN
        INSERT INTO public.habits (space_id, user_id, title, category, icon, color, target_days_per_week, visibility)
        VALUES (
            v_space_id,
            v_user_id,
            TRIM(p_starter_habit->>'title'),
            COALESCE(p_starter_habit->>'category', p_initial_goal->>'category', 'health'),
            COALESCE(p_starter_habit->>'icon', 'Sparkles'),
            COALESCE(p_starter_habit->>'color', '#8DA885'),
            COALESCE((p_starter_habit->>'targetDaysPerWeek')::INT, 7),
            COALESCE(p_starter_habit->>'visibility', 'shared')
        );
    END IF;

    -- Initialize private finance settings if not set
    INSERT INTO public.finance_settings (user_id, space_id, daily_budget, savings_goal, savings_current, no_spend_streak)
    VALUES (v_user_id, v_space_id, 0, 0, 0, 0)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN jsonb_build_object('success', true, 'space_id', v_space_id, 'cat_id', v_cat_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
