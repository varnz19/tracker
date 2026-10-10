# ☕ Sam & Varnz ♡ Pixel Café — Cozy Pixel-Cat Life Tracker

**Sam & Varnz ♡ Pixel Café** is a charming, hand-crafted pixel-art virtual pet sanctuary combined with a comprehensive life-tracking, productivity, and shared friendship platform for two friends.

The application allows Sam and Varnz to customize their cats, dress them in layered outfits, decorate their shared café, track habits and productivity, earn Paw Points, and see each other's progress in real time.

---

## 🌟 Highlights & Features

### 1. Cozy Pixel Café Scene
- **Living 2.5D Pixel Room:** Hand-crafted parquet wood flooring, wooden wall paneling, daylight/stars arched window, hanging fairy lights garland, and placeable café furniture.
- **Autonomous Pixel Cats:** Sam's cat (*Mochi*) and Varnz's cat (*Boba*) roam the café with bounded movement, facing orientation flips, blinking cycles, sleeping bubbles, and interactive click reactions.
- **Sweet Dialogue:** Speech bubble featuring encouraging dialogue and café chatter.
- **Interactive Decor Slots:** Place and arrange Espresso Bars, Cozy Booths, Donut Cushion Beds, Monstera Plants, Hanging Fairy Lamps, and Woven Paw Rugs.

### 2. Composable Layered Cat Creator & Wardrobe
- **Layered Vector Sprite Engine:** Crisp 36×36 pixel grid rendered with `shape-rendering="crispEdges"`.
  - **Genetics:** Fur colors (Cream, Ginger, Silver, Velvet Black, Strawberry Calico, Starlight Lilac), patterns (Tabby, Stripes, Tuxedo, Calico, Spots), eye colors, ear styles (Pointed, Folded, Round), and tail styles (Fluffy, Bobtail, Sleek, Star).
  - **Outfits:** Barista Apron, Strawberry Hoodie, Oat Cream Sweater, Matcha Dungarees, Starlight Wizard Cape, Striped Sailor Tee.
  - **Headwear:** Strawberry Beret, Pastry Chef Toque, Frog Beanie, Wildflower Blossom Halo, Golden Crown, Mini Witch Hat.
  - **Accessories:** Jingle Bell Collar, Heart Glasses, Autumn Plaid Scarf, Floating Fairy Dust, Angel Wings.
- **Live Wardrobe Studio:** Stage pedestal preview with pose switcher (`Idle`, `Walk`, `Sit`, `Sleep`), equipped badges, and item locks.

### 3. Complete Tracker System
- **Daily Productivity & Tasks:** Priority indicators (Urgent, Medium, Low), due dates, recurrence tags, and personal vs. shared visibility.
- **Habit Tracking:** 7-day visual check-in grid with continuous streak calculations.
- **Study & Work Pomodoro:** 25-minute focus / 5-minute break cycles with subject selector and auto-logging study history (+25 🐾 bonus).
- **Health & Self-Care (Private):** 8-glass water hydration counter, sleep duration slider, pixel mood faces (`Purrfect`, `Cozy`, `Playful`, `Sleepy`, `Gentle Hug`), and private reflection journal.
- **Money & Treats (Mindful Tracker):** Daily treat budget tracker, expense/income logger, no-spend day streak, and rainy-day savings progress bar.
- **Personal Life:** Event countdowns (birthdays, festivals), cozy book reviews with 5-star ratings, and a friendship bucket list.
- **Custom Tracker Builder:** Create trackers for any metric (Checkbox, Numeric, Duration, Amount, Star Rating, Text Notes).

### 4. Paw Points Economy & Achievements
- **Paw Points (🐾):** Earn points for completing tasks, logging habits, study sessions, and mutual milestones.
- **Rewards Boutique:** Unlock and purchase wardrobe clothing and café furniture.
- **20+ Achievements:** Unlocked badges for habit streaks, café decorating, hydration, and duo accomplishments.

### 5. Shared Friendship Space
- **Invite Code:** One-click copy for the shared café code (`COZY-SAM-VARNZ`).
- **Mutual Goals & Challenges:** Shared progress bars for duo activities.
- **Accountability Cheers:** Instant virtual coffee cheers sent to your bestie.
- **Activity Feed:** Filtered shared updates that protect private health and journal data.
- **Dual Profile Switcher:** Seamlessly toggle between Sam and Varnz in the top bar to test the shared experience on a single screen.

---

## 🛠️ Technology Stack

- **Frontend:** React 19, Vite
- **Styling:** Vanilla CSS (curated design system tokens, pixel shadows, custom animations)
- **Icons:** Lucide React
- **Sound Effects:** Pure Web Audio API synthesizers (instant pop, meow chirrup, coin chime, completion fanfare)
- **Celebrations:** Canvas Confetti
- **Testing:** Vitest
- **Backend & Database:** Supabase PostgreSQL with Row Level Security (RLS)

---

## 🚀 Getting Started

### 1. Installation

```bash
git clone https://github.com/varnz19/tracker.git
cd tracker
npm install
```

### 2. Run the Development Server

```bash
npm run dev
```

Visit `http://localhost:5173` (or the port indicated in your terminal).

### 3. Run Unit Tests

```bash
npm test
```

All 5 core unit tests verify habit streak continuity, level/EXP progression, privacy filters, and reward calculations.

### 4. Build for Production

```bash
npm run build
```

---

## 🗄️ Supabase Database Setup & RLS

The database deliverables are located in the `supabase/` directory:

1. **`supabase/migrations/01_initial_schema.sql`**:
   - 15 relational tables (`profiles`, `spaces`, `space_members`, `cats`, `catalog_items`, `user_inventory`, `room_layouts`, `paw_wallets`, `paw_transactions`, `trackers`, `tracker_entries`, `tasks`, `habits`, `habit_completions`, `shared_challenges`, `activity_events`).
   - Secure server-side RPC functions:
     - `award_paw_points(p_space_id, p_amount, p_type, p_description, p_ref_id)`
     - `purchase_shop_item(p_space_id, p_catalog_item_id)`
     - `join_space_by_code(p_invite_code)`
   - Strict Row Level Security (RLS) policies:
     - Private trackers, health logs, and journals are strictly viewable only by their owner (`auth.uid() = user_id`).
     - Shared café elements and challenges are viewable by members of the space.

2. **`supabase/seed.sql`**:
   - Seed data for wardrobe items, café decor, and starter furniture.

### Connecting to Supabase:
1. Create a project at [supabase.com](https://supabase.com).
2. Copy and paste the contents of `01_initial_schema.sql` and `seed.sql` into the Supabase SQL Editor and execute.
3. Copy `.env.example` to `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
4. Restart Vite. The app will automatically connect to your database!
*(Note: If no `.env` is provided, the application runs seamlessly in local mode with persistent browser storage).*

---

## 💖 Made for Sam & Varnz
Crafted with love, cozy pixel art, warm coffee, and sweet purrs.
