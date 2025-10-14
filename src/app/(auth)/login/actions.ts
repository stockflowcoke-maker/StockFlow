
"use server";

import { z } from "zod";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminClient } from "@/lib/supabase/admin";
import { sendVerificationCode } from "@/lib/twilio";


type State = {
  status: "error" | "success" | "rejected" | "requires_2fa";
  message: string;
} | null;

const schema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export async function login(
  prevState: State,
  formData: FormData
): Promise<State> {
  const supabase = createServerActionClient({ cookies });

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors.map((e) => e.message).join(", "),
    };
  }

  const { email, password } = parsed.data;

  // 1. Authenticate with password
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    // Check if the user exists but the password was wrong
    const { data: userExists } = await adminClient.from('users').select('id').eq('email', email).single();
    if (userExists) {
        return { status: "error", message: "Invalid credentials. Please check your email and password." };
    }
    // If user does not exist, it might be a pending confirmation
    return { status: "error", message: "This account does not exist or has not been confirmed. Please sign up or check your email for a confirmation link." };
  }

  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) {
    return { status: "error", message: "Could not establish a session. Please try again." };
  }

  // Use the admin client to get profile details, bypassing RLS if necessary for this step
  const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("role, status, phone_number, is_phone_verified")
      .eq("id", data.user.id)
      .single();

  if (profileError || !profile) {
      await supabase.auth.signOut();
      return {
          status: "error",
          message: "Profile not found for this user. Please contact support.",
      };
  }

  if (profile.status !== 'active') {
      await supabase.auth.signOut();
      const message = profile.status === 'pending'
          ? 'Your account is pending approval. You will be notified once it is reviewed.'
          : 'Your account has been suspended. Please contact support.';
      return { status: 'rejected', message };
  }
  
  // Set user role as a custom claim for secure server-side checks.
  await adminClient.auth.admin.updateUserById(session.user.id, {
      app_metadata: { user_role: profile.role }
  });

  const isPasswordLogin = session.user.app_metadata.provider === 'email';
  if (isPasswordLogin && (profile.role === 'admin' || profile.role === 'super_admin') && profile.phone_number && !profile.is_phone_verified) {
    try {
      await sendVerificationCode(profile.phone_number);
      redirect(`/verify-2fa`);
    } catch (e) {
      return { status: "error", message: "Failed to send 2FA code. Please contact support." };
    }
  }

  switch (profile.role) {
    case 'admin':
      redirect('/admin-dashboard');
    case 'super_admin':
      redirect('/super-admin-dashboard');
    case 'staff':
    case 'cashier':
    case 'stock_manager':
        redirect('/staff-dashboard');
    default:
        await supabase.auth.signOut();
        return { status: 'error', message: 'Unsupported account role.' };
  }
}
