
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
        const { data: profile } = await adminClient
            .from("profiles")
            .select("role, status")
            .eq("id", session.user.id)
            .single();

        if (profile) {
            // Set the custom claim on the user's token.
            await adminClient.auth.admin.updateUserById(session.user.id, {
                app_metadata: { user_role: profile.role }
            });
            
             // Re-authenticate to get the new token with the claim.
            await supabase.auth.setSession(session);

            // Redirect based on role.
            switch (profile.role) {
                case 'admin':
                    return NextResponse.redirect(`${requestUrl.origin}/admin-dashboard`);
                case 'super_admin':
                    return NextResponse.redirect(`${requestUrl.origin}/super-admin-dashboard`);
                default:
                    // Redirect non-admins/super-admins to login with an error
                    return NextResponse.redirect(`${requestUrl.origin}/login?error=Unsupported role for this login method.`);
            }
        }
    }
  }

  // URL to redirect to after sign in process completes
  return NextResponse.redirect(`${requestUrl.origin}/login?error=Authentication failed. Please try again.`);
}
