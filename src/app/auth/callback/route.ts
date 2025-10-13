
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { adminClient } from '@/lib/supabase/admin'
import { createServerClient } from '@supabase/ssr';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next')

  if (code) {
    const cookieStore = cookies();
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { cookies: () => cookieStore }
    );
    const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      return NextResponse.redirect(`${requestUrl.origin}/login?error=Could not authenticate user: ${error.message}`);
    }

    if (session) {
      // If 'next' param exists (from password reset), redirect there.
      if (next) {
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
          return NextResponse.redirect(`${requestUrl.origin}/login?error=Profile not found. Please contact support.`);
      }

      // Set user role as a custom claim for secure server-side checks.
      await adminClient.auth.admin.updateUserById(session.user.id, {
          app_metadata: { user_role: profile.role }
      });
      
      // Refresh the session to apply the new custom claim.
      await supabase.auth.refreshSession();
      
      // Redirect based on role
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

  // Fallback for any other case
  return NextResponse.redirect(`${requestUrl.origin}/login?error=Invalid authentication flow.`);
}
