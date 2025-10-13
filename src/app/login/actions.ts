
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { adminClient } from "@/lib/supabase/admin";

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

  // 1. Authenticate the user
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return { status: "error", message: "Invalid credentials. Please check your email and password." };
  }
  
  // 2. Use the admin client to fetch the user's profile to get their role.
  // This bypasses RLS for this one critical step.
  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("role, status")
    .eq("id", authData.user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return { status: "error", message: "Profile not found. Your account may not have been fully provisioned. Please contact support." };
  }

  // 3. Set a custom claim on the user's token with their role.
  // This is the "token-based" security you wanted.
  await adminClient.auth.admin.updateUserById(authData.user.id, {
    app_metadata: { user_role: profile.role }
  });

  // 4. Check account status
  if (profile.status !== "active") {
    await supabase.auth.signOut();
    return { status: "rejected", message: `Your account is currently ${profile.status}. Please contact support.` };
  }

  // 5. Redirect based on the fetched role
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
       return { status: "error", message: "Your account role is not supported for this login page." };
  }
}
