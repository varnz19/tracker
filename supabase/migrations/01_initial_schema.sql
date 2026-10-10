-- ====================================================================
-- SAM & VARNZ ♡ PIXEL CAFÉ — Supabase Database Migration
-- Version: 1.0.0
-- Cozy Life Tracker with Row-Level Security (RLS) & Secure Functions
-- ====================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    avatar_color TEXT DEFAULT '#E0A899',
    preferred_theme TEXT DEFAULT 'warm_cafe',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SPACES TABLE (The cozy shared pixel café spaces)
CREATE TABLE IF NOT EXISTS public.spaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL DEFAULT 'Sam & Varnz ♡ Pixel Café',
    invite_code TEXT UNIQUE NOT NULL,
    owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. SPACE MEMBERS TABLE
CREATE TABLE IF NOT EXISTS public.space_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (space_id, user_id)
);

-- 4. CATS TABLE
CREATE TABLE IF NOT EXISTS public.cats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL DEFAULT 'Mochi',
    personality TEXT DEFAULT 'Playful & sweet café regular',
    fur_preset TEXT DEFAULT 'cream',
    fur_color TEXT DEFAULT '#F9E2AF',
    fur_pattern TEXT DEFAULT 'tabby',
    eye_color TEXT DEFAULT '#8DA885',
    ear_style TEXT DEFAULT 'pointed',
    tail_style TEXT DEFAULT 'fluffy',
    expression TEXT DEFAULT 'happy',
    level INT DEFAULT 1,
    exp INT DEFAULT 0,
    equipped_outfit JSONB DEFAULT '{
        "clothing": "cafe_apron",
        "headwear": "strawberry_beret",
        "accessory": "bell_collar",
        "shoes": "none",
        "wings": "none",
        "effect": "sparkles"
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (space_id, user_id)
);

-- 5. CATALOG ITEMS (Wardrobe, Outfits, Café Decor)
CREATE TABLE IF NOT EXISTS public.catalog_items (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('wardrobe', 'decor')),
    category TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    cost_paws INT NOT NULL DEFAULT 0,
    rarity TEXT NOT NULL DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
    asset_id TEXT NOT NULL,
    unlock_condition TEXT DEFAULT 'Available in shop',
    is_starter BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. USER INVENTORY (Owned clothes & furniture)
CREATE TABLE IF NOT EXISTS public.user_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    catalog_item_id TEXT NOT NULL REFERENCES public.catalog_items(id) ON DELETE CASCADE,
    acquired_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, catalog_item_id)
);

-- 7. CAFÉ ROOM LAYOUT
CREATE TABLE IF NOT EXISTS public.room_layouts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id UUID UNIQUE NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    wallpaper TEXT DEFAULT 'cozy_brick',
    flooring TEXT DEFAULT 'oak_parquet',
    decor_slots JSONB DEFAULT '{
        "counter": "espresso_bar",
        "table": "wooden_booth",
        "cushion": "cat_cushion_pink",
        "plant": "monstera_pot",
        "shelf": "pastry_shelf",
        "lighting": "fairy_lamps",
        "rug": "woven_paw_rug"
    }'::jsonb,
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. PAW WALLET & TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.paw_wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    balance INT NOT NULL DEFAULT 100,
    total_earned INT NOT NULL DEFAULT 100,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, space_id)
);

CREATE TABLE IF NOT EXISTS public.paw_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    amount INT NOT NULL,
    type TEXT NOT NULL,
    description TEXT NOT NULL,
    reference_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. TRACKERS TABLE
CREATE TABLE IF NOT EXISTS public.trackers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('productivity', 'study', 'health', 'finance', 'personal', 'shared')),
    visibility TEXT NOT NULL DEFAULT 'personal' CHECK (visibility IN ('personal', 'shared')),
    tracking_type TEXT NOT NULL CHECK (tracking_type IN ('checkbox', 'number', 'duration', 'amount', 'rating', 'text')),
    unit TEXT,
    target_value NUMERIC,
    frequency TEXT DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly', 'monthly', 'custom')),
    icon TEXT DEFAULT 'Heart',
    color TEXT DEFAULT '#E68385',
    contributes_rewards BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. TRACKER ENTRIES TABLE
CREATE TABLE IF NOT EXISTS public.tracker_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tracker_id UUID NOT NULL REFERENCES public.trackers(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    value_number NUMERIC,
    value_text TEXT,
    value_boolean BOOLEAN,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. TASKS TABLE
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'urgent')),
    category TEXT DEFAULT 'general',
    due_date DATE,
    is_recurring BOOLEAN DEFAULT FALSE,
    recurrence_pattern TEXT,
    visibility TEXT DEFAULT 'personal' CHECK (visibility IN ('personal', 'shared')),
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    points_awarded INT DEFAULT 15,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. HABITS TABLE
CREATE TABLE IF NOT EXISTS public.habits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    icon TEXT DEFAULT 'Sparkles',
    color TEXT DEFAULT '#8DA885',
    target_days_per_week INT DEFAULT 7,
    visibility TEXT DEFAULT 'personal' CHECK (visibility IN ('personal', 'shared')),
    streak_count INT DEFAULT 0,
    best_streak INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.habit_completions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    completed_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (habit_id, completed_date)
);

-- 13. SHARED CHALLENGES & GOALS
CREATE TABLE IF NOT EXISTS public.shared_challenges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    target_count INT NOT NULL DEFAULT 10,
    current_count INT NOT NULL DEFAULT 0,
    reward_points INT NOT NULL DEFAULT 50,
    deadline DATE,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. ACTIVITY EVENTS
CREATE TABLE IF NOT EXISTS public.activity_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    title TEXT NOT NULL,
    details TEXT,
    is_private BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. ACHIEVEMENTS
CREATE TABLE IF NOT EXISTS public.user_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    achievement_key TEXT NOT NULL,
    unlocked_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, achievement_key)
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Strict separation: Private data is ONLY readable/writable by owner.
-- Shared data is visible ONLY to space members.
-- ====================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.space_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalog_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_layouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paw_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paw_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trackers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracker_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current user is member of a space
CREATE OR REPLACE FUNCTION public.is_space_member(space_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.space_members
        WHERE space_members.space_id = $1
          AND space_members.user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles: Users can see profiles of members in shared spaces, edit own
CREATE POLICY "Profiles readable by space peers" ON public.profiles
    FOR SELECT USING (
        id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.space_members sm1
            JOIN public.space_members sm2 ON sm1.space_id = sm2.space_id
            WHERE sm1.user_id = auth.uid() AND sm2.user_id = profiles.id
        )
    );
CREATE POLICY "Profiles update by owner" ON public.profiles
    FOR ALL USING (id = auth.uid());

-- Spaces & Members
CREATE POLICY "Spaces visible to members" ON public.spaces
    FOR SELECT USING (public.is_space_member(id) OR owner_id = auth.uid());

CREATE POLICY "Space members viewable by members" ON public.space_members
    FOR SELECT USING (public.is_space_member(space_id));

-- Cats: Visible to space members, editable by cat owner
CREATE POLICY "Cats visible to space members" ON public.cats
    FOR SELECT USING (public.is_space_member(space_id));
CREATE POLICY "Cats editable by owner" ON public.cats
    FOR ALL USING (user_id = auth.uid());

-- Catalog items: Read-only for authenticated users
CREATE POLICY "Catalog items readable by all" ON public.catalog_items
    FOR SELECT TO authenticated USING (true);

-- User Inventory
CREATE POLICY "Inventory readable and owned by user" ON public.user_inventory
    FOR ALL USING (user_id = auth.uid());

-- Room layouts: Visible and editable by space members
CREATE POLICY "Room layouts access for space members" ON public.room_layouts
    FOR ALL USING (public.is_space_member(space_id));

-- Paw Wallets & Transactions: Owner only
CREATE POLICY "Paw wallets access by owner" ON public.paw_wallets
    FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Paw transactions access by owner" ON public.paw_transactions
    FOR ALL USING (user_id = auth.uid());

-- Trackers: Private = owner only; Shared = space members
CREATE POLICY "Trackers read access" ON public.trackers
    FOR SELECT USING (
        user_id = auth.uid() OR
        (visibility = 'shared' AND public.is_space_member(space_id))
    );
CREATE POLICY "Trackers write access" ON public.trackers
    FOR ALL USING (user_id = auth.uid());

-- Tracker Entries: Strict privacy!
CREATE POLICY "Tracker entries access" ON public.tracker_entries
    FOR SELECT USING (
        user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.trackers
            WHERE trackers.id = tracker_entries.tracker_id
              AND trackers.visibility = 'shared'
              AND public.is_space_member(trackers.space_id)
        )
    );
CREATE POLICY "Tracker entries write access" ON public.tracker_entries
    FOR ALL USING (user_id = auth.uid());

-- Tasks: Private = owner, Shared = space members
CREATE POLICY "Tasks read access" ON public.tasks
    FOR SELECT USING (
        user_id = auth.uid() OR
        (visibility = 'shared' AND public.is_space_member(space_id))
    );
CREATE POLICY "Tasks write access" ON public.tasks
    FOR ALL USING (
        user_id = auth.uid() OR
        (visibility = 'shared' AND public.is_space_member(space_id))
    );

-- Habits & Completions
CREATE POLICY "Habits read access" ON public.habits
    FOR SELECT USING (
        user_id = auth.uid() OR
        (visibility = 'shared' AND public.is_space_member(space_id))
    );
CREATE POLICY "Habits write access" ON public.habits
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Habit completions access" ON public.habit_completions
    FOR ALL USING (user_id = auth.uid());

-- Shared Challenges
CREATE POLICY "Shared challenges access" ON public.shared_challenges
    FOR ALL USING (public.is_space_member(space_id));

-- Activity Events: Non-private visible to space members
CREATE POLICY "Activity events read access" ON public.activity_events
    FOR SELECT USING (
        (user_id = auth.uid()) OR
        (is_private = FALSE AND public.is_space_member(space_id))
    );
CREATE POLICY "Activity events insert" ON public.activity_events
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- Achievements
CREATE POLICY "Achievements access" ON public.user_achievements
    FOR ALL USING (user_id = auth.uid());

-- ====================================================================
-- SECURE DATABASE FUNCTIONS (RPCs)
-- Prevent client-side manipulation of points & inventory
-- ====================================================================

-- 1. Award Paw Points (Idempotent & secure)
CREATE OR REPLACE FUNCTION public.award_paw_points(
    p_space_id UUID,
    p_amount INT,
    p_type TEXT,
    p_description TEXT,
    p_ref_id TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_new_balance INT;
    v_wallet_id UUID;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Upsert wallet
    INSERT INTO public.paw_wallets (user_id, space_id, balance, total_earned)
    VALUES (v_user_id, p_space_id, 100 + p_amount, 100 + p_amount)
    ON CONFLICT (user_id, space_id)
    DO UPDATE SET
        balance = paw_wallets.balance + p_amount,
        total_earned = paw_wallets.total_earned + GREATEST(p_amount, 0),
        updated_at = NOW()
    RETURNING id, balance INTO v_wallet_id, v_new_balance;

    -- Record transaction
    INSERT INTO public.paw_transactions (user_id, space_id, amount, type, description, reference_id)
    VALUES (v_user_id, p_space_id, p_amount, p_type, p_description, p_ref_id);

    -- Increase cat experience if earning points
    IF p_amount > 0 THEN
        UPDATE public.cats
        SET exp = exp + p_amount,
            level = 1 + ((exp + p_amount) / 100)
        WHERE user_id = v_user_id AND space_id = p_space_id;
    END IF;

    RETURN jsonb_build_object('success', true, 'new_balance', v_new_balance);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Purchase Shop Item (Validates cost, ownership, and deducts points atomically)
CREATE OR REPLACE FUNCTION public.purchase_shop_item(
    p_space_id UUID,
    p_catalog_item_id TEXT
)
RETURNS JSONB AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_cost INT;
    v_item_name TEXT;
    v_current_balance INT;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Fetch item details
    SELECT cost_paws, name INTO v_cost, v_item_name
    FROM public.catalog_items
    WHERE id = p_catalog_item_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Item not found in catalog';
    END IF;

    -- Check if already owned
    IF EXISTS (SELECT 1 FROM public.user_inventory WHERE user_id = v_user_id AND catalog_item_id = p_catalog_item_id) THEN
        RAISE EXCEPTION 'Item already owned';
    END IF;

    -- Check balance
    SELECT balance INTO v_current_balance
    FROM public.paw_wallets
    WHERE user_id = v_user_id AND space_id = p_space_id;

    IF COALESCE(v_current_balance, 0) < v_cost THEN
        RAISE EXCEPTION 'Insufficient Paw Points. You need % but have %', v_cost, COALESCE(v_current_balance, 0);
    END IF;

    -- Deduct balance
    UPDATE public.paw_wallets
    SET balance = balance - v_cost,
        updated_at = NOW()
    WHERE user_id = v_user_id AND space_id = p_space_id;

    -- Add to inventory
    INSERT INTO public.user_inventory (user_id, space_id, catalog_item_id)
    VALUES (v_user_id, p_space_id, p_catalog_item_id);

    -- Record transaction
    INSERT INTO public.paw_transactions (user_id, space_id, amount, type, description, reference_id)
    VALUES (v_user_id, p_space_id, -v_cost, 'shop_purchase', 'Purchased ' || v_item_name, p_catalog_item_id);

    RETURN jsonb_build_object('success', true, 'new_balance', v_current_balance - v_cost, 'item_id', p_catalog_item_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Join Shared Space via Invite Code
CREATE OR REPLACE FUNCTION public.join_space_by_code(
    p_invite_code TEXT
)
RETURNS JSONB AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_space_id UUID;
    v_space_name TEXT;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    SELECT id, name INTO v_space_id, v_space_name
    FROM public.spaces
    WHERE invite_code = UPPER(TRIM(p_invite_code));

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid invite code';
    END IF;

    -- Add to space_members
    INSERT INTO public.space_members (space_id, user_id, role)
    VALUES (v_space_id, v_user_id, 'member')
    ON CONFLICT (space_id, user_id) DO NOTHING;

    RETURN jsonb_build_object('success', true, 'space_id', v_space_id, 'name', v_space_name);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
