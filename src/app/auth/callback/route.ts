
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { adminClient } from '@/lib/supabase/admin'
import { createServerClient } from '@supabase/ssr';
import { sendVerificationCode } from '@/lib/twilio';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next')
  const type = requestUrl.searchParams.get('type');

  const cookieStore = cookies();
  const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: () => cookieStore }
  );

  // If a 'code' is present, it's an OAuth or email confirmation flow
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) {
      return NextResponse.redirect(`${requestUrl.origin}/login?error=Could not authenticate user: ${error.message}`);
    }
  }

  // After code exchange or for a direct login, get the session
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !session) {
      return NextResponse.redirect(`${requestUrl.origin}/login?error=Your session has expired. Please log in again.`);
  }

  // If the type is 'signup' and it's a new user, redirect to confirmed page.
  // The check for `created_at` being very recent helps distinguish new signups.
  const isNewUser = new Date().getTime() - new Date(session.user.created_at).getTime() < 60000; // 1 minute threshold
  if (type === 'signup' || isNewUser) {
    return NextResponse.redirect(`${requestUrl.origin}/confirmed`);
  }

  // If 'next' param exists (from password reset), redirect there.
  if (next) {
    return NextResponse.redirect(requestUrl.origin + next);
  }

  // Default behavior: Check profile and redirect to the correct dashboard.
  const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("role, status, phone_number, is_phone_verified")
      .eq("id", session.user.id)
      .single();

  if (profileError || !profile) {
      await supabase.auth.signOut();
      return NextResponse.redirect(`${requestUrl.origin}/login?error=Profile not found. Please contact support.`);
  }

  if (profile.status !== "active") {
    await supabase.auth.signOut();
    const errorMessage = profile.status === 'pending' 
      ? 'Your account is pending approval. Please wait for an administrator to review it.'
      : `Your account is not active. Status: ${profile.status}.`;
    return NextResponse.redirect(`${requestUrl.origin}/login?error=${encodeURIComponent(errorMessage)}`);
  }

  // Set user role as a custom claim for secure server-side checks.
  await adminClient.auth.admin.updateUserById(session.user.id, {
      app_metadata: { user_role: profile.role }
  });
  
  // Handle 2FA for admin roles if phone is not verified and it exists.
  // Google sign-ins bypass this as they are already verified by a trusted provider.
  const isPasswordLogin = session.user.app_metadata.provider === 'email';
  if (isPasswordLogin && (profile.role === 'admin' || profile.role === 'super_admin') && profile.phone_number && !profile.is_phone_verified) {
    try {
      await sendVerificationCode(profile.phone_number);
      return NextResponse.redirect(`${requestUrl.origin}/verify-2fa`);
    } catch (e) {
      return NextResponse.redirect(`${requestUrl.origin}/login?error=Failed to send 2FA code. Please contact support.`);
    }
  }
      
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
