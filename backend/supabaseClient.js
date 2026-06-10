import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
const hasRealValue = (value) => value && !value.includes("your-") && !value.includes("example");

export const isSupabaseConfigured = hasRealValue(SUPABASE_URL) && hasRealValue(SUPABASE_SERVICE_ROLE_KEY);

export const supabase = isSupabaseConfigured ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false
  }
}) : null;
