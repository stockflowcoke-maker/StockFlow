
'use client'
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react';

export default function AuthCallback() {
  const router = useRouter()

  useEffect(() => {
    const getSessionAndRedirect = async () => {
      const supabase = createClient();
      // The session should be available automatically after the redirect.
      // The middleware handles refreshing it. We just need to get it.
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session) {
        // If we can't get a session, something went wrong.
        console.error('Auth callback error:', error?.message);
        router.replace('/login?error=Authentication failed. Please try again.');
        return;
      }

      // We have a session, now let's find out the user's role to redirect them.
      // A server-side check is more secure, but for a client-side callback,
      // we can fetch the profile.
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, status')
        .eq('id', data.session.user.id)
        .single();
        
      if (profile?.role === 'admin') {
        router.replace('/admin-dashboard');
      } else if (profile?.role === 'super_admin') {
        router.replace('/super-admin-dashboard');
      } else if (['staff', 'cashier', 'stock_manager'].includes(profile?.role || '')) {
        router.replace('/staff-dashboard');
      } else {
        // If profile is missing or role is unknown, go to a safe default.
        router.replace('/login?message=Account confirmed. Please log in to continue.');
      }
    };

    getSessionAndRedirect();
  }, [router])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-muted/40">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Finalizing sign-in, please wait...</p>
    </div>
  )
}
