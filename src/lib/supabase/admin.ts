
import { createClient } from '@supabase/supabase-js'
import 'server-only';
import type { Database } from '../database.types';

// This client is intended for server-side use only, for operations that require bypassing RLS.
// It uses the service role key, which should be kept secret and only used on the server.
export const adminClient = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);
