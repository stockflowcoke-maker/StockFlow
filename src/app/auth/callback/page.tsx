'use client'
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react';

export default function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get('code');
    const next = searchParams.get('next') ?? '/';
    
    const exchangeCodeForSession = async (authCode: string) => {
      const supabase = createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(authCode);

      if (error) {
        console.error('Auth callback code exchange error:', error.message);
        router.replace(`/login?error=Authentication failed: ${error.message}`);
        return;
      }
      
      // After session is created, the middleware will handle redirection on the next navigation.
      // We trigger that navigation here.
      router.replace(next);
    }
    
    if (code) {
      exchangeCodeForSession(code);
    } else {
        // This might happen if the user lands here directly or if the auth provider redirect fails.
        // It can also be the destination after a password reset link is clicked.
        // We'll try to get the session and redirect.
        const getSessionAndRedirect = async () => {
            const supabase = createClient();
            const { data, error } = await supabase.auth.getSession();

            if (error || !data.session) {
                router.replace('/login?error=Your session could not be verified. Please log in.');
                return;
            }
            
            // If there's a session, redirect to the 'next' param or a default.
            router.replace(next);
        };
        getSessionAndRedirect();
    }
  }, [router, searchParams])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-muted/40">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Finalizing authentication, please wait...</p>
    </div>
  )
}
