
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { adminClient } from "@/lib/supabase/admin";

type State = {
  status: "error" | "success" | "rejected";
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
  const supabase = createClient();

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors.map((e) => e.message).join(", "),
    };
  }

  const { email, password } = parsed.data;

  // 1. Authenticate with password
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    console.error("Login error:", authError?.message);
    return {
      status: "error",
      message: "Invalid credentials. Please check your email and password.",
    };
  }

  // The cookie is automatically set by the Supabase server client.
  // Now, we need to check the user's role to redirect them correctly.
  
  // Use the admin client to get profile details, bypassing RLS if necessary for this step
  const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("role, status")
      .eq("id", authData.user.id)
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
  
  // All checks passed, redirect based on role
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

