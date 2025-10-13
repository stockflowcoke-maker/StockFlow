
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
  email: z.string().email(),
  password: z.string().min(1),
});

export async function login(_: any, formData: FormData): Promise<State> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Invalid input" };
  }

  const { email, password } = parsed.data;
  const supabase = createServerActionClient({ cookies });

  // 1. Authenticate the user's password
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return { status: "error", message: "Invalid credentials. Please check your email and password." };
  }
  
  // 2. Use the admin client to fetch the user's profile
  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("role, status, phone_number, is_phone_verified")
    .eq("id", authData.user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return { status: "error", message: "Profile not found. Please contact support." };
  }

  // 3. Check account status before proceeding
  if (profile.status !== "active") {
    await supabase.auth.signOut();
    return { status: "rejected", message: `Your account is currently ${profile.status}. Please contact support.` };
  }

  // 4. Handle role-specific login paths
  if (profile.role === "staff" || profile.role === "cashier" || profile.role === "stock_manager") {
    await supabase.auth.signOut();
    return { status: "error", message: "Staff must use the Staff Login page." };
  }
  
  if (profile.role !== "admin" && profile.role !== "super_admin") {
     await supabase.auth.signOut();
     return { status: "error", message: "Your account role is not supported for this login page." };
  }
  
  // 5. Trigger 2FA if the phone number exists and is not yet verified
  if (profile.phone_number && !profile.is_phone_verified) {
    try {
      await sendVerificationCode(profile.phone_number);
      // Redirect to 2FA page. The user is already in a session from signInWithPassword.
      redirect(`/verify-2fa?email=${encodeURIComponent(email)}`);
    } catch (error: any) {
      return { status: "error", message: `Could not send verification code: ${error.message}` };
    }
  }

  // 6. If 2FA is not needed or already passed, finalize login
  await adminClient.auth.admin.updateUserById(authData.user.id, {
    app_metadata: { user_role: profile.role }
  });

  // Redirect based on the fetched role
  switch (profile.role) {
    case "super_admin":
      redirect("/super-admin-dashboard");
      break;
    case "admin":
      redirect("/admin-dashboard");
      break;
    default:
       await supabase.auth.signOut();
       return { status: "error", message: "An unexpected error occurred during login." };
  }
}
