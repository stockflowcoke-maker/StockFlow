
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { adminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next')

  if (code) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      return NextResponse.redirect(`${requestUrl.origin}/login?error=Could not authenticate user: ${error.message}`);
    }

    if (session) {
      if (next) {
        // If there's a 'next' parameter (e.g., from a password reset link), redirect there.
        return NextResponse.redirect(requestUrl.origin + next);
      }

      // Default behavior: Check profile and redirect to the correct dashboard.
      const { data: profile, error: profileError } = await adminClient
          .from("profiles")
          .select("role, status")
          .eq("id", session.user.id)
          .single();

      if (profileError || !profile) {
          await supabase.auth.signOut();
          return NextResponse.redirect(`${requestUrl.origin}/login?error=Profile not found or could not be retrieved.`);
      }

      // Set the user role as a custom claim.
      await adminClient.auth.admin.updateUserById(session.user.id, {
          app_metadata: { user_role: profile.role }
      });
      
      // Refresh the session to include the new custom claim.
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
              return NextResponse.redirect(`${requestUrl.origin}/login?error=Unsupported account role.`);
      }
    }
  }

  // Fallback for email confirmations that don't involve code exchange or if something goes wrong.
  return NextResponse.redirect(`${requestUrl.origin}/login?message=Email confirmed! You can now log in.`);
}
