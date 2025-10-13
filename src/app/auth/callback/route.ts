
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import type { NextRequest } from 'next/server'
import { adminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
       console.error("OAuth callback error:", error.message);
       return NextResponse.redirect(`${requestUrl.origin}/login?error=Could not authenticate user`);
    }

    if (session?.user) {
        // After successful OAuth, fetch the user's profile to get their role.
        // We use adminClient here to bypass RLS in this trusted server-side context.
        const { data: profile, error: profileError } = await adminClient
            .from("profiles")
            .select("role, status")
            .eq("id", session.user.id)
            .single();

        if (profileError || !profile) {
            await supabase.auth.signOut();
            return NextResponse.redirect(`${requestUrl.origin}/login?error=Profile not found or could not be retrieved.`);
        }

        // Set the custom claim on the user's token.
        // This is critical for our RLS policies to work correctly.
        const { error: updateUserError } = await adminClient.auth.admin.updateUserById(session.user.id, {
            app_metadata: { user_role: profile.role }
        });

        if (updateUserError) {
            await supabase.auth.signOut();
            return NextResponse.redirect(`${requestUrl.origin}/login?error=Failed to set user role.`);
        }
        
        // Re-authenticate to get the new token with the custom claim. This is essential.
        await supabase.auth.setSession(session);

        // Redirect based on the user's role.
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
                return NextResponse.redirect(`${requestUrl.origin}/login?error=Unsupported role for this login method.`);
        }
    }
  }

  // Fallback redirect if the flow fails for any other reason.
  return NextResponse.redirect(`${requestUrl.origin}/login?error=Authentication failed. Please try again.`);
}
