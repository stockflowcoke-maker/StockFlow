
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import 'server-only';
import { cookies } from 'next/headers';
import type { Database } from './database.types';

// This client is intended for server-side use only, for operations that require bypassing RLS.
// It uses the service role key, which should be kept secret and only used on the server.
// We are using the createServerComponentClient and passing the service role key in options.
export const adminClient = createServerComponentClient<Database>(
  { cookies },
  {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
  }
);
