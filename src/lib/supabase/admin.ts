import { createClient } from "@supabase/supabase-js";

// This client uses the SERVICE_ROLE_KEY and should only be used on the server
// in trusted environments. It bypasses all RLS policies.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error("Supabase URL or Service Role Key is missing from environment variables.");
    // In a real app, you might throw an error or handle this case more gracefully.
    // For now, we log it to avoid crashing the server on startup.
}

export const adminClient = createClient(
  supabaseUrl || '',
  supabaseServiceKey || ''
);
