"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type State = {
  status: "error" | "success" | "rejected";
  message: string;
} | null;

const schema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export async function login(prevState: State, formData: FormData): Promise<State> {
  // Step 1: Validate inputs
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors.map((e) => e.message).join(", "),
    };
  }

  const { email, password } = parsed.data;
  const supabase = createClient();

  // Step 2: Sign in the user
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return { status: "error", message: "Invalid credentials. Please try again." };
  }

  // Step 3: Create an authenticated Supabase client using the user's access token
  const supabaseWithAuth = createClient(authData.session?.access_token);

  // Step 4: Query the profile securely under RLS
  const { data: profile, error: profileError } = await supabaseWithAuth
    .from("profiles")
    .select("role, status")
    .eq("id", authData.user.id)
    .single();

  if (profileError || !profile) {
    console.error("Profile fetch error:", profileError);
    return {
      status: "error",
      message: "Your profile could not be found. Please contact support.",
    };
  }
  
  if (profile.status !== 'active') {
    await supabase.auth.signOut();
    const message = profile.status === 'pending'
      ? "Your account is pending approval. Please wait for an administrator to review it."
      : "Your account has been suspended. Please contact support.";
    return { status: "rejected", message };
  }

  // Step 5: Redirect based on role
  switch (profile.role) {
    case "super_admin":
      redirect("/super-admin-dashboard");
      break;
    case "admin":
      redirect("/admin-dashboard");
      break;
    case "staff":
    case "cashier":
    case "stock_manager":
      await supabase.auth.signOut();
      return { status: "error", message: "Staff must use the Staff Login page." };
      break; // break is good practice, though redirect exits.
    default:
      await supabase.auth.signOut();
      return { status: "error", message: "User role could not be determined." };
  }
}
