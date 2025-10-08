
import { createClient } from '@supabase/supabase-js';
import 'server-only';

// This is a server-only module that exports a Supabase client initialized with the service_role key.
// It is used for administrative tasks that require bypassing RLS policies.
// DO NOT EXPOSE THIS CLIENT TO THE BROWSER.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  throw new Error('Supabase URL or Service Role Key is missing from environment variables.');
}

export const adminClient = createClient(supabaseUrl, serviceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
