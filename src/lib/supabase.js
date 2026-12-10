import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project-id.supabase.co' &&
    !supabaseUrl.includes('your-project')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Parses the strict 2-login Google email allowlist from VITE_ALLOWED_GOOGLE_EMAILS.
 * Capped at 2 email addresses so the café strictly supports only 2 accounts.
 */
export function getAllowedGoogleEmails() {
  const raw = import.meta.env.VITE_ALLOWED_GOOGLE_EMAILS || '';
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 2);
}

export function isGoogleVerifiedUser(authUser) {
  if (!authUser || !authUser.email) return false;
  const hasGoogleIdentity =
    authUser.app_metadata?.provider === 'google' ||
    (Array.isArray(authUser.app_metadata?.providers) &&
      authUser.app_metadata.providers.includes('google')) ||
    (Array.isArray(authUser.identities) &&
      authUser.identities.some((id) => id.provider === 'google'));

  return Boolean(hasGoogleIdentity && (authUser.email_confirmed_at || authUser.user_metadata?.email_verified !== false));
}

export function verifyAllowedAccount(authUser) {
  if (!authUser) {
    return { allowed: false, reason: 'Please sign in with Google to enter the café.' };
  }

  if (!isGoogleVerifiedUser(authUser)) {
    return {
      allowed: false,
      reason: 'Google verification is required. Please sign in using a verified Google account.',
    };
  }

  const allowedEmails = getAllowedGoogleEmails();
  if (allowedEmails.length === 0) {
    return {
      allowed: false,
      reason:
        'No allowed Google emails configured. Set VITE_ALLOWED_GOOGLE_EMAILS (up to 2 emails) in your .env file.',
    };
  }

  const email = authUser.email.trim().toLowerCase();
  if (!allowedEmails.includes(email)) {
    return {
      allowed: false,
      reason: `Access denied for ${authUser.email}. Only the 2 authorized Google accounts configured for this café can sign in.`,
    };
  }

  return { allowed: true, email };
}

export async function signInWithGoogle() {
  if (!supabase) {
    return { error: new Error('Supabase is not configured yet.') };
  }
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
      queryParams: {
        prompt: 'select_account',
      },
    },
  });
}

export async function signOutUser() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function checkSupabaseConnection() {
  if (!isSupabaseConfigured || !supabase) {
    return { connected: false, message: 'Supabase credentials not configured yet in .env' };
  }
  try {
    const { error } = await supabase.from('catalog_items').select('id').limit(1);
    if (error && error.code !== 'PGRST116') {
      return { connected: false, message: error.message };
    }
    return { connected: true, message: 'Connected to Supabase PostgreSQL' };
  } catch (err) {
    return { connected: false, message: err.message || 'Connection error' };
  }
}
