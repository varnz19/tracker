import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const defaultDbPath = path.resolve(process.cwd(), 'server/data/pixel-cafe.sqlite');
const dbPath = path.resolve(process.env.DB_PATH || defaultDbPath);

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    avatar_url TEXT DEFAULT '',
    provider TEXT NOT NULL DEFAULT 'google',
    initial_goal_json TEXT DEFAULT '{}',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS spaces (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    invite_code TEXT UNIQUE NOT NULL,
    owner_id TEXT NOT NULL,
    room_layout_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS space_members (
    space_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'member',
    joined_at TEXT NOT NULL,
    PRIMARY KEY (space_id, user_id),
    FOREIGN KEY (space_id) REFERENCES spaces(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS cats (
    id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    personality TEXT DEFAULT '',
    fur_preset TEXT DEFAULT 'cream_puff',
    fur_color TEXT DEFAULT '#B5C99A',
    fur_pattern TEXT DEFAULT 'tabby',
    eye_color TEXT DEFAULT '#8DA885',
    ear_style TEXT DEFAULT 'folded',
    tail_style TEXT DEFAULT 'fluffy',
    expression TEXT DEFAULT 'happy',
    level INTEGER NOT NULL DEFAULT 1,
    exp INTEGER NOT NULL DEFAULT 0,
    habit_affinity TEXT DEFAULT 'health',
    goal_motto TEXT DEFAULT '',
    equipped_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE (space_id, user_id),
    FOREIGN KEY (space_id) REFERENCES spaces(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS wallets (
    user_id TEXT NOT NULL,
    space_id TEXT NOT NULL,
    balance INTEGER NOT NULL DEFAULT 50,
    total_earned INTEGER NOT NULL DEFAULT 50,
    PRIMARY KEY (user_id, space_id)
  );

  CREATE TABLE IF NOT EXISTS inventory (
    user_id TEXT NOT NULL,
    space_id TEXT NOT NULL,
    item_id TEXT NOT NULL,
    acquired_at TEXT NOT NULL,
    PRIMARY KEY (user_id, item_id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    priority TEXT DEFAULT 'medium',
    category TEXT DEFAULT 'productivity',
    due_date TEXT DEFAULT '',
    is_recurring INTEGER DEFAULT 0,
    recurrence_pattern TEXT DEFAULT 'none',
    visibility TEXT DEFAULT 'personal',
    is_completed INTEGER DEFAULT 0,
    completed_at TEXT,
    points_awarded INTEGER DEFAULT 15,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS habits (
    id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT DEFAULT 'health',
    icon TEXT DEFAULT 'Sparkles',
    color TEXT DEFAULT '#8DA885',
    target_days_per_week INTEGER DEFAULT 7,
    visibility TEXT DEFAULT 'personal',
    streak_count INTEGER DEFAULT 0,
    best_streak INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS habit_completions (
    habit_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    completed_date TEXT NOT NULL,
    PRIMARY KEY (habit_id, user_id, completed_date),
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS shared_challenges (
    id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    target_count INTEGER NOT NULL DEFAULT 5,
    current_count INTEGER NOT NULL DEFAULT 0,
    reward_points INTEGER NOT NULL DEFAULT 50,
    deadline TEXT DEFAULT '',
    is_completed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS custom_trackers (
    id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT DEFAULT 'personal',
    visibility TEXT DEFAULT 'personal',
    tracking_type TEXT DEFAULT 'number',
    unit TEXT DEFAULT '',
    target_value REAL DEFAULT 10,
    frequency TEXT DEFAULT 'daily',
    icon TEXT DEFAULT 'Heart',
    color TEXT DEFAULT '#E68385',
    contributes_rewards INTEGER DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tracker_entries (
    id TEXT PRIMARY KEY,
    tracker_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    date TEXT NOT NULL,
    value_number REAL,
    value_text TEXT,
    value_boolean INTEGER,
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    FOREIGN KEY (tracker_id) REFERENCES custom_trackers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS activity_events (
    id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    title TEXT NOT NULL,
    details TEXT DEFAULT '',
    is_private INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_achievements (
    user_id TEXT NOT NULL,
    space_id TEXT NOT NULL,
    achievement_key TEXT NOT NULL,
    unlocked_at TEXT NOT NULL,
    PRIMARY KEY (user_id, achievement_key)
  );

  CREATE TABLE IF NOT EXISTS health_logs (
    user_id TEXT NOT NULL,
    space_id TEXT NOT NULL,
    log_date TEXT NOT NULL,
    water_glasses INTEGER NOT NULL DEFAULT 0,
    sleep_hours REAL NOT NULL DEFAULT 8,
    current_mood TEXT DEFAULT '',
    journal_notes TEXT DEFAULT '',
    PRIMARY KEY (user_id, log_date)
  );

  CREATE TABLE IF NOT EXISTS finance_settings (
    user_id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    daily_budget REAL NOT NULL DEFAULT 0,
    savings_goal REAL NOT NULL DEFAULT 0,
    savings_current REAL NOT NULL DEFAULT 0,
    no_spend_streak INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS finance_transactions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    space_id TEXT NOT NULL,
    title TEXT NOT NULL,
    amount REAL NOT NULL,
    type TEXT NOT NULL DEFAULT 'expense',
    category TEXT DEFAULT 'café',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS study_sessions (
    id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    subject TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 25,
    completed_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS personal_books (
    id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    author TEXT DEFAULT '',
    rating INTEGER DEFAULT 5,
    finished INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS personal_bucket_items (
    id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    text TEXT NOT NULL,
    done INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS personal_countdowns (
    id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    target_date TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS calorie_settings (
    user_id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL,
    daily_goal INTEGER NOT NULL DEFAULT 2000,
    target_mode TEXT NOT NULL DEFAULT 'custom',
    height_cm REAL,
    weight_kg REAL,
    age INTEGER,
    sex TEXT DEFAULT 'female',
    activity_level TEXT DEFAULT 'moderate',
    weight_goal TEXT DEFAULT 'maintain'
  );

  CREATE TABLE IF NOT EXISTS calorie_entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    space_id TEXT NOT NULL,
    log_date TEXT NOT NULL,
    food_name TEXT NOT NULL,
    calories INTEGER NOT NULL,
    meal_type TEXT NOT NULL DEFAULT 'snack',
    protein_g REAL DEFAULT 0,
    carbs_g REAL DEFAULT 0,
    fat_g REAL DEFAULT 0,
    created_at TEXT NOT NULL
  );
`);

// Safe migration for existing calorie_settings tables
const calCols = db.prepare('PRAGMA table_info(calorie_settings)').all().map((c) => c.name);
const alterStatements = [
  ['target_mode', "ALTER TABLE calorie_settings ADD COLUMN target_mode TEXT NOT NULL DEFAULT 'custom'"],
  ['height_cm', 'ALTER TABLE calorie_settings ADD COLUMN height_cm REAL'],
  ['weight_kg', 'ALTER TABLE calorie_settings ADD COLUMN weight_kg REAL'],
  ['age', 'ALTER TABLE calorie_settings ADD COLUMN age INTEGER'],
  ['sex', "ALTER TABLE calorie_settings ADD COLUMN sex TEXT DEFAULT 'female'"],
  ['activity_level', "ALTER TABLE calorie_settings ADD COLUMN activity_level TEXT DEFAULT 'moderate'"],
  ['weight_goal', "ALTER TABLE calorie_settings ADD COLUMN weight_goal TEXT DEFAULT 'maintain'"],
];
for (const [col, sql] of alterStatements) {
  if (!calCols.includes(col)) db.exec(sql);
}

export const DEFAULT_ROOM_LAYOUT = {
  counter: 'espresso_bar',
  table: 'wooden_booth',
  cushion: 'cat_cushion_pink',
  plant: 'monstera_pot',
  shelf: 'pastry_shelf',
  lighting: 'fairy_lamps',
  rug: 'woven_paw_rug',
};
