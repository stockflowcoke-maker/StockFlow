
"use server";

import { z } from "zod";
import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

type State = {
  status: "error" | "success" | "rejected";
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
  const supabase = createServerSupabaseClient();

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return { status: "error", message: "Invalid credentials" };
  }
  
  // Use a Supabase Admin Client to bypass any RLS issues and reliably fetch the profile.
  // This is the robust way to handle this server-side check.
  const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  // Fetch profile with Admin Client to ensure it is found.
  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("role, status")
    .eq("id", authData.user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return { status: "error", message: "Profile not found. Please contact support." };
  }

  if (profile.status !== "active") {
    await supabase.auth.signOut();
    return { status: "rejected", message: `Your account is currently ${profile.status}. Please contact support.` };
  }

  // Redirect based on the fetched role
  switch (profile.role) {
    case "super_admin":
      redirect("/super-admin-dashboard");
    case "admin":
      redirect("/admin-dashboard");
    case "staff":
    case "cashier":
    case "stock_manager":
      await supabase.auth.signOut();
      return { status: "error", message: "Staff must use the Staff Login page." };
    default:
       await supabase.auth.signOut();
      return { status: "error", message: "Role not supported" };
  }
}
