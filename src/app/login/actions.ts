
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin"; // Use the dedicated admin client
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
  const supabase = createClient();

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return { status: "error", message: "Invalid credentials" };
  }
  
  // Use the Admin Client to bypass RLS and reliably fetch the profile.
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
