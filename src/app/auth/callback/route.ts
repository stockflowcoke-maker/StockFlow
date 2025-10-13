
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import type { NextRequest } from 'next/server'
import { adminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  // This route handles both OAuth and email confirmation callbacks.
  // If a 'code' is present, it's an OAuth callback.
  if (code) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
       console.error("OAuth callback error:", error.message);
       return NextResponse.redirect(`${requestUrl.origin}/login?error=Could not authenticate user`);
    }

    if (session?.user) {
        const { data: profile, error: profileError } = await adminClient
            .from("profiles")
            .select("role, status")
            .eq("id", session.user.id)
            .single();

        if (profileError || !profile) {
            await supabase.auth.signOut();
            return NextResponse.redirect(`${requestUrl.origin}/login?error=Profile not found or could not be retrieved.`);
        }

        await adminClient.auth.admin.updateUserById(session.user.id, {
            app_metadata: { user_role: profile.role }
        });
        
        await supabase.auth.setSession(session);

        switch (profile.role) {
            case 'admin':
                return NextResponse.redirect(`${requestUrl.origin}/admin-dashboard`);
            case 'super_admin':
                return NextResponse.redirect(`${requestUrl.origin}/super-admin-dashboard`);
            case 'staff':
            case 'cashier':
            case 'stock_manager':
                return NextResponse.redirect(`${requestUrl.origin}/staff-dashboard`);
            default:
                await supabase.auth.signOut();
                return NextResponse.redirect(`${requestUrl.origin}/login?error=Unsupported role.`);
        }
    }
  }

  // If there's no 'code', it's likely an email confirmation.
  // The session is automatically handled by the middleware.
  // We can just redirect to the appropriate dashboard.
  // Note: A more robust solution might check the user's role here as well,
  // but the middleware and subsequent page loads will handle that.
  // For now, a simple redirect to the login page with a success message is clean.
  return NextResponse.redirect(`${requestUrl.origin}/login?message=Email confirmed! You can now log in.`);
}
